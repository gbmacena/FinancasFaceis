"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CampoCategoria } from "@/components/CampoCategoria";
import { CampoValor, erroNoValor } from "@/components/CampoValor";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import transactionService from "@/services/transitionService";
import { Category, Expense } from "@/types";
import { juntarParcela, nomeDoMes, separarParcela } from "@/utils/extrato";

interface EditExpenseDialogProps {
  gasto: Expense;
  categorias: Category[];
  open: boolean;
  onCancel: () => void;
  /** Recebe o mês em que o gasto ficou, como "2026-12". */
  onSaved: (mes: string) => void;
  /** Depois que o diálogo fecha, para decidir onde fica o foco. */
  onClosed: (event: Event) => void;
}

/** Use com `key` por abertura: os campos começam com os dados do gasto. */
export function EditExpenseDialog({
  gasto,
  categorias,
  open,
  onCancel,
  onSaved,
  onClosed,
}: EditExpenseDialogProps) {
  const original = separarParcela(gasto.title);
  const [titulo, setTitulo] = useState(original.titulo);
  const [valor, setValor] = useState(gasto.valueInCents);
  const [data, setData] = useState(gasto.date.slice(0, 10));
  const [novaCategoria, setNovaCategoria] = useState<number>();
  const [erroDoValor, setErroDoValor] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // A lista de categorias pode chegar depois de o diálogo abrir.
  const categoria =
    novaCategoria ??
    categorias.find(({ name }) => name === gasto.category?.name)?.id;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const erro = erroNoValor(valor);
    if (erro) {
      setErroDoValor(erro);
      document.getElementById("valor")?.focus();
      return;
    }

    setIsSaving(true);
    try {
      await transactionService.updateExpense(gasto.uuid, {
        title: juntarParcela(titulo.trim(), gasto.title),
        valueInCents: valor,
        date: data,
        categoryId: categoria,
      });
      const mes = data.slice(0, 7);
      toast.success(
        mes === gasto.date.slice(0, 7)
          ? "Gasto alterado."
          : `Gasto alterado. Agora ele está em ${nomeDoMes(mes)}.`,
      );
      onSaved(mes);
    } catch {
      toast.error(
        "Não foi possível alterar o gasto. Confira os dados e tente de novo.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent onCloseAutoFocus={onClosed}>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>
              {original.parcela ? "Editar parcela" : "Editar gasto"}
            </DialogTitle>
            <DialogDescription>
              {original.parcela
                ? `${original.parcela}. As outras parcelas não mudam.`
                : "Se ele se repete todo mês, os outros meses não mudam."}
            </DialogDescription>
          </DialogHeader>

          <CampoValor
            valor={valor}
            onValor={(centavos) => {
              setErroDoValor("");
              setValor(centavos);
            }}
            erro={erroDoValor}
          />

          <Field id="titulo" rotulo="Descrição">
            <Input
              id="titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              pattern=".*\S.*"
              title="Escreva uma descrição"
              required
            />
          </Field>

          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <Field id="data" rotulo="Data">
              <Input
                id="data"
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
                required
              />
            </Field>
            <CampoCategoria
              categorias={categorias}
              escolhida={categoria}
              onEscolher={setNovaCategoria}
            />
          </div>

          <Button
            type="submit"
            className="min-h-13 text-lg"
            disabled={isSaving}
          >
            {isSaving ? "Salvando…" : "Salvar alterações"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
