"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface DeleteConfirmationDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  expenseTitle?: string;
  isLoading?: boolean;
}

export function DeleteConfirmationDialog({
  open,
  onConfirm,
  onCancel,
  expenseTitle,
  isLoading = false,
}: DeleteConfirmationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Excluir este gasto?</DialogTitle>
          <DialogDescription className="text-lg leading-snug text-tinta">
            <b className="wrap-anywhere">{expenseTitle ?? "O gasto"}</b> sai do
            extrato e o saldo do mês é refeito. Não dá para desfazer.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-7">
          <Button variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Excluindo…" : "Excluir gasto"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
