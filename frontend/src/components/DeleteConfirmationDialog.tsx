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
import { separarParcela } from "@/utils/extrato";

interface DeleteConfirmationDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** Depois que o diálogo fecha, para decidir onde fica o foco. */
  onClosed?: (event: Event) => void;
  expenseTitle?: string;
  isLoading?: boolean;
}

export function DeleteConfirmationDialog({
  open,
  onConfirm,
  onCancel,
  onClosed,
  expenseTitle = "",
  isLoading = false,
}: DeleteConfirmationDialogProps) {
  const { titulo, parcela } = separarParcela(expenseTitle);

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent onCloseAutoFocus={onClosed}>
        <DialogHeader>
          <DialogTitle>
            {parcela ? "Excluir esta parcela?" : "Excluir este gasto?"}
          </DialogTitle>
          <DialogDescription className="text-lg leading-snug text-tinta">
            <b className="wrap-break-word">{titulo}</b>
            {parcela ? (
              <>
                , {parcela.toLowerCase()}. Só esta parcela sai do extrato; as
                outras continuam nos meses delas.
              </>
            ) : (
              " sai do extrato e o saldo do mês é refeito."
            )}{" "}
            Não dá para desfazer.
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
            {isLoading
              ? "Excluindo…"
              : parcela
                ? "Excluir parcela"
                : "Excluir gasto"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
