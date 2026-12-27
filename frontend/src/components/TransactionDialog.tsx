"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { descricao, Field } from "@/components/ui/field";
import transactionService from "@/services/transitionService";
import { getItem } from "@/utils/storage";
import { toast } from "sonner";
import { PlusIcon } from "lucide-react";
import { Expense } from "@/types";
import { useCategories } from "@/hooks/useCategories";
import { formatCurrency, lerCentavos } from "@/utils/formatCurrency";

/** Em centavos. A API recusa acima disso. */
const VALOR_MAXIMO = 1_000_000_000;
const PARCELAS_MAXIMO = 60;
const ANOS_MAXIMO = 5;

const passaDoLimite = (inicio: string, fim: string) => {
  const limite = new Date(inicio);
  limite.setUTCFullYear(limite.getUTCFullYear() + ANOS_MAXIMO);
  return new Date(fim) > limite;
};

type Repeticao = "uma-vez" | "parcelado" | "todo-mes";

export function TransactionDialog({
  onTransactionAdded,
}: {
  onTransactionAdded: () => void;
}) {
  const [open, setOpen] = useState(false);
  const initialFormState = {
    type: "entrada" as "entrada" | "saida",
    title: "",
    valueInCents: 0,
    formattedValue: "R$ 0,00",
    date: "",
    categoryId: undefined,
    installments: undefined,
    isRecurring: false,
    endDate: "",
  };
  const [transactionData, setTransactionData] = useState<
    Omit<Expense, "uuid" | "category"> & {
      categoryId?: number;
      formattedValue?: string;
    }
  >(initialFormState);
  const [repeticao, setRepeticao] = useState<Repeticao>("uma-vez");
  const [erroDoValor, setErroDoValor] = useState("");
  const [erroDasParcelas, setErroDasParcelas] = useState("");
  const [erroDaDataFinal, setErroDaDataFinal] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const categories = useCategories();

  const resetForm = () => {
    setTransactionData(initialFormState);
    setRepeticao("uma-vez");
    setErroDoValor("");
    setErroDasParcelas("");
    setErroDaDataFinal("");
  };

  const handleRepeticao = (nova: Repeticao) => {
    setRepeticao(nova);
    setErroDasParcelas("");
    setErroDaDataFinal("");
    setTransactionData((prev) => ({
      ...prev,
      installments: nova === "parcelado" ? prev.installments : undefined,
      isRecurring: nova === "todo-mes",
      endDate: nova === "todo-mes" ? prev.endDate : "",
    }));
  };

  const handleChange = <K extends keyof typeof transactionData>(
    field: K,
    value: (typeof transactionData)[K],
  ) => {
    setTransactionData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleValueChange = (value: string) => {
    setErroDoValor("");
    const valueInCents = lerCentavos(value);

    setTransactionData((prev) => ({
      ...prev,
      valueInCents,
      formattedValue: formatCurrency(valueInCents),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const erro =
      transactionData.valueInCents <= 0
        ? "Digite um valor maior que zero."
        : transactionData.valueInCents > VALOR_MAXIMO
          ? `O valor máximo é ${formatCurrency(VALOR_MAXIMO)}.`
          : "";
    if (erro) {
      setErroDoValor(erro);
      document.getElementById("valor")?.focus();
      return;
    }

    if (transactionData.type === "saida") {
      const { installments = 1, valueInCents, date, endDate } = transactionData;
      const erroNasParcelas =
        installments > PARCELAS_MAXIMO
          ? `O máximo é ${PARCELAS_MAXIMO} parcelas.`
          : installments > valueInCents
            ? "O valor é baixo demais para tantas parcelas."
            : "";
      if (erroNasParcelas) {
        setErroDasParcelas(erroNasParcelas);
        document.getElementById("parcelas")?.focus();
        return;
      }
      if (endDate && passaDoLimite(date, endDate)) {
        setErroDaDataFinal(`Escolha até ${ANOS_MAXIMO} anos depois do começo.`);
        document.getElementById("data-final")?.focus();
        return;
      }
    }

    setIsSaving(true);
    try {
      const user = getItem<{ uuid: string; name: string }>("user");
      if (!user || !user.uuid) {
        throw new Error("Usuário não autenticado.");
      }

      const userId = user.uuid;

      if (transactionData.type === "entrada") {
        await transactionService.createEntry(userId, {
          valueInCents: transactionData.valueInCents,
          date: transactionData.date,
        });
      } else {
        await transactionService.createExpense(userId, {
          title: transactionData.title,
          valueInCents: transactionData.valueInCents,
          date: transactionData.date,
          categoryId: transactionData.categoryId,
          installments: transactionData.installments ?? 1,
          isRecurring: transactionData.isRecurring,
          endDate: transactionData.isRecurring
            ? transactionData.endDate
            : undefined,
        });
      }

      onTransactionAdded();

      toast.success(
        transactionData.type === "entrada" ? "Entrada salva." : "Gasto salvo.",
      );

      resetForm();
      setOpen(false);
    } catch {
      toast.error(
        `Não foi possível salvar ${
          transactionData.type === "entrada" ? "a entrada" : "o gasto"
        }. Confira os dados e tente de novo.`,
      );
    } finally {
      setIsSaving(false);
    }
  };

  const ehGasto = transactionData.type === "saida";
  const parcelas = transactionData.installments ?? 0;
  const dicaDoValor =
    ehGasto && repeticao === "parcelado"
      ? "O valor total da compra."
      : ehGasto && repeticao === "todo-mes"
        ? "O valor de cada mês."
        : undefined;
  const dicaDasParcelas =
    parcelas > 1 && transactionData.valueInCents > 0
      ? `${parcelas} parcelas de ${formatCurrency(Math.round(transactionData.valueInCents / parcelas))}, uma por mês.`
      : "O total é dividido em partes iguais, uma por mês.";

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) {
          resetForm();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button className="max-[359px]:px-2.5">
          <PlusIcon className="size-5" /> Novo lançamento
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Novo lançamento</DialogTitle>
            <DialogDescription className="sr-only">
              Registre uma entrada ou um gasto.
            </DialogDescription>
          </DialogHeader>

          <fieldset className="grid grid-cols-2 rounded-[var(--radius-peca)] bg-faixa">
            <legend className="sr-only">Tipo</legend>
            {(
              [
                ["entrada", "Entrada"],
                ["saida", "Gasto"],
              ] as const
            ).map(([valor, rotulo]) => (
              <label key={valor} className="opcao relative">
                <input
                  type="radio"
                  name="tipo"
                  value={valor}
                  checked={transactionData.type === valor}
                  onChange={() => handleChange("type", valor)}
                  className="sr-only"
                />
                {rotulo}
              </label>
            ))}
          </fieldset>

          <Field
            id="valor"
            rotulo="Valor"
            dica={ehGasto ? dicaDoValor : undefined}
            erro={erroDoValor}
          >
            <Input
              id="valor"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={transactionData.formattedValue || ""}
              onChange={(e) => handleValueChange(e.target.value)}
              aria-describedby={descricao(
                "valor",
                erroDoValor,
                ehGasto && dicaDoValor,
              )}
              aria-invalid={Boolean(erroDoValor)}
              required
              className="numero largo min-h-18 text-right text-[clamp(2rem,9vw,2.75rem)]"
            />
          </Field>

          {ehGasto && (
            <Field id="titulo" rotulo="Descrição">
              <Input
                id="titulo"
                placeholder="Aluguel, mercado, farmácia"
                value={transactionData.title}
                onChange={(e) => handleChange("title", e.target.value)}
                required
              />
            </Field>
          )}

          <div className={ehGasto ? "grid grid-cols-2 gap-3 sm:gap-5" : "grid"}>
            <Field
              id="data"
              rotulo={
                ehGasto && repeticao === "parcelado"
                  ? "Primeira parcela"
                  : ehGasto && repeticao === "todo-mes"
                    ? "Começa em"
                    : "Data"
              }
            >
              <Input
                id="data"
                type="date"
                value={transactionData.date}
                onChange={(e) => handleChange("date", e.target.value)}
                required
              />
            </Field>
            {ehGasto && (
              <Field id="categoria" rotulo="Categoria">
                <select
                  id="categoria"
                  className="campo"
                  value={transactionData.categoryId || ""}
                  onChange={(e) =>
                    handleChange("categoryId", Number(e.target.value))
                  }
                  required
                >
                  <option value="" disabled>
                    Escolha a categoria
                  </option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </div>

          {ehGasto && (
            <>
              <fieldset>
                <legend className="mb-1.5 font-semibold">
                  Como esse gasto se repete
                </legend>
                <div className="grid grid-cols-3 rounded-[var(--radius-peca)] bg-faixa">
                  {(
                    [
                      ["uma-vez", "Uma vez"],
                      ["parcelado", "Parcelado"],
                      ["todo-mes", "Todo mês"],
                    ] as const
                  ).map(([valor, rotulo]) => (
                    <label key={valor} className="opcao relative">
                      <input
                        type="radio"
                        name="repeticao"
                        value={valor}
                        checked={repeticao === valor}
                        onChange={() => handleRepeticao(valor)}
                        className="sr-only"
                      />
                      {rotulo}
                    </label>
                  ))}
                </div>
              </fieldset>
              {repeticao === "parcelado" && (
                <Field
                  id="parcelas"
                  rotulo="Número de parcelas"
                  dica={dicaDasParcelas}
                  erro={erroDasParcelas}
                >
                  <Input
                    id="parcelas"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    step={1}
                    value={transactionData.installments || ""}
                    onChange={(e) => {
                      setErroDasParcelas("");
                      handleChange("installments", Number(e.target.value));
                    }}
                    aria-describedby={descricao(
                      "parcelas",
                      erroDasParcelas,
                      dicaDasParcelas,
                    )}
                    aria-invalid={Boolean(erroDasParcelas)}
                    required
                  />
                </Field>
              )}
              {repeticao === "todo-mes" && (
                <Field
                  id="data-final"
                  rotulo="Repete até"
                  dica="O gasto entra em cada mês até esta data."
                  erro={erroDaDataFinal}
                >
                  <Input
                    id="data-final"
                    type="date"
                    min={transactionData.date || undefined}
                    value={transactionData.endDate}
                    onChange={(e) => {
                      setErroDaDataFinal("");
                      handleChange("endDate", e.target.value);
                    }}
                    aria-describedby={descricao(
                      "data-final",
                      erroDaDataFinal,
                      true,
                    )}
                    aria-invalid={Boolean(erroDaDataFinal)}
                    required
                  />
                </Field>
              )}
            </>
          )}

          <Button
            type="submit"
            className="min-h-13 text-lg"
            disabled={isSaving}
          >
            {isSaving
              ? "Salvando…"
              : ehGasto
                ? "Salvar gasto"
                : "Salvar entrada"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
