"use client";

import { useMemo } from "react";
import { Trash2Icon } from "lucide-react";
import { ExtratoTabela } from "./ExtratoTabela";
import type { Destaque } from "./DashboardCharts";
import { Button } from "@/components/ui/button";
import { Expense } from "@/types";
import {
  maisRecentesPrimeiro,
  nomeDaCategoria,
  nomeDoMes,
} from "@/utils/extrato";

interface DashboardTableProps {
  expenses: Expense[];
  mes: string;
  categoria?: string;
  destaque: Destaque;
  onRemove: (expense: Expense) => void;
}

export function DashboardTable({
  expenses,
  mes,
  categoria,
  destaque,
  onRemove,
}: DashboardTableProps) {
  const emOrdem = useMemo(() => maisRecentesPrimeiro(expenses), [expenses]);

  return (
    <ExtratoTabela
      gastos={emOrdem}
      legenda={`Gastos de ${nomeDoMes(mes)}, do mais recente ao mais antigo`}
      rotuloDoTotal={categoria ? `Total em ${categoria}` : "Total de gastos"}
      marcado={(gasto) =>
        destaque?.tipo === "categoria"
          ? nomeDaCategoria(gasto) === destaque.id
          : destaque?.id === gasto.uuid
      }
      acoes={(gasto) => (
        <Button
          id={`excluir-${gasto.uuid}`}
          variant="icon"
          onClick={() => onRemove(gasto)}
          title="Excluir"
          aria-label={`Excluir ${gasto.title}`}
        >
          <Trash2Icon className="size-[1.125rem]" />
        </Button>
      )}
    />
  );
}
