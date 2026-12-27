"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import transactionService from "@/services/transitionService";
import { toast } from "sonner";
import { EditExpenseDialogProps } from "@/types";
import { useCategories } from "@/hooks/useCategories";

/**
 * Fora de uso: a edição está desativada desde o commit 03b12dd e nenhuma tela
 * abre este diálogo. Para religar, conserte a edição e habilite o "Salvar".
 */
export function EditExpenseDialog({
  expense,
  onExpenseUpdated,
  onClose,
}: EditExpenseDialogProps) {
  const [title, setTitle] = useState(expense.title);
  const [value, setValue] = useState(expense.value);
  const [date, setDate] = useState(expense.date.slice(0, 10));
  const [categoryId, setCategoryId] = useState<number | undefined>(
    expense.categoryId,
  );
  const categories = useCategories();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await transactionService.updateExpense(expense.uuid, {
        title,
        value,
        date,
        categoryId,
      });

      toast.success("Gasto atualizado.");
      onExpenseUpdated();
      onClose();
    } catch {
      toast.error("Não foi possível atualizar o gasto. Tente de novo.");
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Editar gasto</DialogTitle>
            <DialogDescription>
              A edição está desativada por enquanto. Para corrigir, exclua o
              gasto e lance de novo.
            </DialogDescription>
          </DialogHeader>
          <Field id="titulo" rotulo="Descrição">
            <Input
              id="titulo"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </Field>
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <Field id="valor" rotulo="Valor (R$)">
              <Input
                id="valor"
                type="number"
                step="0.01"
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
                required
                className="numero"
              />
            </Field>
            <Field id="data" rotulo="Data">
              <Input
                id="data"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </Field>
          </div>
          <Field id="categoria" rotulo="Categoria">
            <select
              id="categoria"
              className="campo"
              value={categoryId || ""}
              onChange={(e) => setCategoryId(Number(e.target.value))}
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
          <DialogFooter>
            <Button type="submit" disabled>
              Salvar gasto
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
