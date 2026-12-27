"use client";

import { GraficoBarras } from "@/components/GraficoBarras";
import { Expense } from "@/types";
import {
  separarParcela,
  somarGastos,
  totaisPorCategoria,
} from "@/utils/extrato";

/** O que está marcado no extrato, a partir dos gráficos. */
export type Destaque = { tipo: "categoria" | "gasto"; id: string } | null;

interface DashboardChartsProps {
  expenses: Expense[];
  destaque: Destaque;
  onDestaque: (destaque: Destaque) => void;
}

export function DashboardCharts({
  expenses,
  destaque,
  onDestaque,
}: DashboardChartsProps) {
  const total = somarGastos(expenses);
  const maiores = [...expenses]
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 5);
  const ativo = (tipo: "categoria" | "gasto") =>
    destaque?.tipo === tipo ? destaque.id : null;
  const marcar = (tipo: "categoria" | "gasto") => (id: string | null) =>
    onDestaque(id ? { tipo, id } : null);

  return (
    <>
      <GraficoBarras
        titulo="Por categoria"
        total={total}
        itens={totaisPorCategoria(expenses).map(({ nome, valor }) => ({
          id: nome,
          nome,
          valor,
        }))}
        ativo={ativo("categoria")}
        onAtivo={marcar("categoria")}
      />
      <GraficoBarras
        titulo={maiores.length > 1 ? "Maiores gastos" : "Maior gasto"}
        total={total}
        itens={maiores.map((gasto) => ({
          id: gasto.uuid,
          nome: separarParcela(gasto.title).titulo,
          valor: Math.abs(gasto.value),
        }))}
        ativo={ativo("gasto")}
        onAtivo={marcar("gasto")}
      />
    </>
  );
}
