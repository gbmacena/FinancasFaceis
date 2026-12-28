"use client";

import { useMemo } from "react";
import { PencilIcon, Trash2Icon } from "lucide-react";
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
  onEdit: (expense: Expense) => void;
  onRemove: (expense: Expense) => void;
}

export function DashboardTable({
  expenses,
  mes,
  categoria,
  destaque,
  onEdit,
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
        <>
          <Button
            id={`editar-${gasto.uuid}`}
            variant="icon"
            className="w-7 min-[360px]:w-9 md:w-11"
            onClick={() => onEdit(gasto)}
            title="Editar"
            aria-label={`Editar ${gasto.title}`}
          >
            <PencilIcon className="size-[1.125rem]" />
          </Button>
          <Button
            id={`excluir-${gasto.uuid}`}
            variant="icon"
            className="w-7 min-[360px]:w-9 md:w-11"
            onClick={() => onRemove(gasto)}
            title="Excluir"
            aria-label={`Excluir ${gasto.title}`}
          >
            <Trash2Icon className="size-[1.125rem]" />
          </Button>
        </>
      )}
    />
  );
}
