"use client";

import { Button } from "@/components/ui/button";
import { PrinterIcon } from "lucide-react";
import { DashboardTable } from "@/components/DashboardTable";
import type { Destaque } from "@/components/DashboardCharts";
import { Expense } from "@/types";
import { nomeDoMes, plural } from "@/utils/extrato";

interface DashboardExpensesProps {
  expenses: Expense[];
  mes: string;
  categoria?: string;
  destaque: Destaque;
  onEdit: () => void;
  onRemove: (expense: Expense) => void;
  onPrint: () => void;
  onLimparCategoria: () => void;
}

export function DashboardExpenses({
  expenses,
  mes,
  categoria,
  destaque,
  onEdit,
  onRemove,
  onPrint,
  onLimparCategoria,
}: DashboardExpensesProps) {
  return (
    <section aria-labelledby="gastos">
      {expenses.length > 0 ? (
        <>
          <div className="margem flex min-h-17 flex-wrap items-center justify-between gap-3 py-3">
            <h2 id="gastos" className="text-lg font-bold">
              {plural(expenses.length, "gasto", "gastos")}
              {categoria && ` em ${categoria}`}
            </h2>
            <Button variant="outline" onClick={onPrint}>
              <PrinterIcon className="size-5" />
              Imprimir
            </Button>
          </div>
          <DashboardTable
            expenses={expenses}
            mes={mes}
            categoria={categoria}
            destaque={destaque}
            onEdit={onEdit}
            onRemove={onRemove}
          />
          <p className="margem pb-8 text-[0.9375rem] text-tinta-2">
            As entradas são somadas no saldo e não aparecem linha a linha.
          </p>
        </>
      ) : (
        <>
          <div className="margem py-9">
            <h2 id="gastos" className="largo text-[clamp(1.75rem,6vw,2.75rem)]">
              {categoria ? `Nada em ${categoria} neste mês` : "Folha em branco"}
            </h2>
            <p className="mt-4 max-w-[52ch] text-lg leading-snug">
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
          </div>
          <div className="pauta h-[280px]" aria-hidden="true" />
        </>
      )}
    </section>
  );
}
