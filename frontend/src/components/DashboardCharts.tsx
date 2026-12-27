"use client";

import { useMemo } from "react";
import { GraficoBarras } from "@/components/GraficoBarras";
import { Expense } from "@/types";
import {
  type Comparacao,
  separarParcela,
  somarGastos,
  totaisPorCategoria,
} from "@/utils/extrato";
import { formatNumber } from "@/utils/formatCurrency";

/** O que está marcado no extrato, a partir dos gráficos. */
export type Destaque = { tipo: "categoria" | "gasto"; id: string } | null;

interface DashboardChartsProps {
  expenses: Expense[];
  comparacao?: Comparacao | null;
  destaque: Destaque;
  fixado: Destaque;
  onDestaque: (destaque: Destaque) => void;
  onEscolher: (destaque: NonNullable<Destaque>) => void;
}

function detalheDa(comparacao: Comparacao, categoria: string) {
  const { antes, diferenca } = comparacao.porCategoria[categoria];
  if (diferenca === 0) return "Sem diferença";
  if (antes === 0) return `Sem gasto em ${comparacao.mes}`;
  return `${formatNumber(Math.abs(diferenca))} a ${diferenca > 0 ? "mais" : "menos"}`;
}

export function DashboardCharts({
  expenses,
  comparacao,
  destaque,
  fixado,
  onDestaque,
  onEscolher,
}: DashboardChartsProps) {
  const total = useMemo(() => somarGastos(expenses), [expenses]);
  const categorias = useMemo(
    () =>
      totaisPorCategoria(expenses).map(({ nome, valor }) => ({
        id: nome,
        nome,
        valor,
        detalhe: comparacao ? detalheDa(comparacao, nome) : undefined,
      })),
    [expenses, comparacao],
  );
  const maiores = useMemo(
    () =>
      [...expenses]
        .sort((a, b) => Math.abs(b.valueInCents) - Math.abs(a.valueInCents))
        .slice(0, 5)
        .map((gasto) => ({
          id: gasto.uuid,
          nome: separarParcela(gasto.title).titulo,
          valor: Math.abs(gasto.valueInCents),
        })),
    [expenses],
  );

  const ligar = (tipo: "categoria" | "gasto") => ({
    ativo: destaque?.tipo === tipo ? destaque.id : null,
    fixado: fixado?.tipo === tipo ? fixado.id : null,
    onAtivo: (id: string | null) => onDestaque(id ? { tipo, id } : null),
    onEscolher: (id: string) => onEscolher({ tipo, id }),
  });

  return (
    <>
      <GraficoBarras
        titulo="Por categoria"
        legenda={
          comparacao
            ? `Comparado a ${comparacao.mes}${comparacao.ateODia ? `, até o dia ${comparacao.ateODia}` : ""}`
            : undefined
        }
        total={total}
        itens={categorias}
        {...ligar("categoria")}
      />
      <GraficoBarras
        titulo={maiores.length > 1 ? "Maiores gastos" : "Maior gasto"}
        total={total}
        itens={maiores}
        {...ligar("gasto")}
      />
    </>
  );
}
