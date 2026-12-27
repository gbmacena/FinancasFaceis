import { ReactNode } from "react";
import { CircleAlertIcon } from "lucide-react";
import { Label } from "@/components/ui/label";

interface FieldProps {
  id: string;
  rotulo: string;
  dica?: ReactNode;
  erro?: string;
  children: ReactNode;
}

/** Ligue o campo com `aria-describedby={descricao(id, erro, dica)}`. */
export const descricao = (id: string, erro?: string, dica?: unknown) =>
  erro ? `${id}-erro` : dica ? `${id}-dica` : undefined;

export function Field({ id, rotulo, dica, erro, children }: FieldProps) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <Label htmlFor={id}>{rotulo}</Label>
      {children}
      {erro ? (
        <p
          id={`${id}-erro`}
          role="alert"
          className="flex items-start gap-1.5 text-[0.9375rem] font-medium text-alerta"
        >
          <CircleAlertIcon className="mt-0.5 size-[1.125rem] shrink-0" />
          {erro}
        </p>
      ) : (
        dica && (
          <p id={`${id}-dica`} className="text-[0.9375rem] text-tinta-2">
            {dica}
          </p>
        )
      )}
    </div>
  );
}

export function FormError({ children }: { children?: ReactNode }) {
  return (
    <div role="alert">
      {children && (
        <p className="flex items-start gap-2 bg-alerta-papel p-3 font-semibold text-alerta">
          <CircleAlertIcon className="mt-0.5 size-5 shrink-0" />
          {children}
        </p>
      )}
    </div>
  );
}
