"use client";

import { useMemo, useState } from "react";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { EditExpenseDialog } from "./EditExpenseDialog";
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
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const emOrdem = useMemo(() => maisRecentesPrimeiro(expenses), [expenses]);

  return (
    <>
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
              variant="icon"
              disabled
              onClick={() => setEditingExpense(gasto)}
              title="Editar (desativado)"
              aria-label={`Editar ${gasto.title} (desativado)`}
              className="max-md:hidden"
            >
              <PencilIcon className="size-[1.125rem]" />
            </Button>
            <Button
              variant="icon"
              onClick={() => onRemove(gasto)}
              title="Excluir"
              aria-label={`Excluir ${gasto.title}`}
            >
              <Trash2Icon className="size-[1.125rem]" />
            </Button>
          </>
        )}
      />

      {editingExpense && (
        <EditExpenseDialog
          expense={editingExpense}
          onExpenseUpdated={() => {
            setEditingExpense(null);
            onEdit(editingExpense);
          }}
          onClose={() => setEditingExpense(null)}
        />
      )}
    </>
  );
}
