"use client";

import { Button } from "@/components/ui/button";
import { FileDownIcon } from "lucide-react";
import { DashboardTable } from "@/components/DashboardTable";
import type { Destaque } from "@/components/DashboardCharts";
import { Expense } from "@/types";
import { nomeDoMes, plural } from "@/utils/extrato";

interface DashboardExpensesProps {
  expenses: Expense[];
  mes: string;
  categoria?: string;
  destaque: Destaque;
  /** Verdadeiro enquanto o mês escolhido ainda não chegou. */
  desatualizado: boolean;
  onRemove: (expense: Expense) => void;
  onPrint: () => void;
  onLimparCategoria: () => void;
}

export function DashboardExpenses({
  expenses,
  mes,
  categoria,
  destaque,
  desatualizado,
  onRemove,
  onPrint,
  onLimparCategoria,
}: DashboardExpensesProps) {
  const vazia = expenses.length === 0;

  return (
    <section aria-labelledby="gastos">
      <div
        className={`margem flex flex-wrap items-center justify-between gap-3 ${
          vazia ? "pt-9" : "min-h-17 py-3"
        }`}
      >
        <h2
          id="gastos"
          tabIndex={-1}
          className={
            vazia
              ? "largo text-[clamp(1.75rem,6vw,2.75rem)]"
              : "text-lg font-bold"
          }
        >
          {!vazia
            ? `${plural(expenses.length, "gasto", "gastos")}${categoria ? ` em ${categoria}` : ""}`
            : categoria
              ? `Nada em ${categoria} neste mês`
              : "Folha em branco"}
        </h2>
        {!vazia && (
          <Button variant="outline" onClick={onPrint} disabled={desatualizado}>
            <FileDownIcon className="size-5" />
            Salvar em PDF
          </Button>
        )}
      </div>

      {vazia ? (
        <>
          <p className="margem max-w-[60ch] pt-4 pb-9 text-lg leading-snug">
            {categoria ? (
              <button
                type="button"
                onClick={onLimparCategoria}
                className="elo min-h-11"
              >
                Ver todas as categorias
              </button>
            ) : (
              <>
                Nenhum gasto registrado em {nomeDoMes(mes)}. Use &quot;Novo
                lançamento&quot; para anotar o primeiro. Entradas não aparecem
                aqui: elas vão direto para o saldo.
              </>
            )}
          </p>
          <div className="pauta h-[280px]" aria-hidden="true" />
        </>
      ) : (
        <>
          <DashboardTable
            expenses={expenses}
            mes={mes}
            categoria={categoria}
            destaque={destaque}
            onRemove={onRemove}
          />
          <p className="margem pb-8 text-[0.9375rem] text-tinta-2">
            As entradas são somadas no saldo e não aparecem linha a linha.
          </p>
        </>
      )}
    </section>
  );
}
