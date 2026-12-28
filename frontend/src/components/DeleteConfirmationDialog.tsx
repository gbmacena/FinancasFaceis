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
import { Entry, Expense } from "@/types";
import { ehGasto, partesDaData, separarParcela } from "@/utils/extrato";
import { formatCurrency } from "@/utils/formatCurrency";

interface DeleteConfirmationDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** Depois que o diálogo fecha, para decidir onde fica o foco. */
  onClosed?: (event: Event) => void;
  item: Expense | Entry | null;
  isLoading?: boolean;
}

export function DeleteConfirmationDialog({
  open,
  onConfirm,
  onCancel,
  onClosed,
  item,
  isLoading = false,
}: DeleteConfirmationDialogProps) {
  if (!item) return null;

  const { titulo, parcela } = ehGasto(item)
    ? separarParcela(item.title)
    : {
        titulo: `${formatCurrency(item.valueInCents)} de ${partesDaData(item.date).inteira}`,
        parcela: null,
      };
  const nome = parcela ? "parcela" : ehGasto(item) ? "gasto" : "entrada";

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent onCloseAutoFocus={onClosed}>
        <DialogHeader>
          <DialogTitle>
            Excluir {nome === "gasto" ? "este" : "esta"} {nome}?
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
            {isLoading ? "Excluindo…" : `Excluir ${nome}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
