import { TriangleAlertIcon } from "lucide-react";
import { formatCurrency, formatNumber } from "@/utils/formatCurrency";

interface ContaDoMesProps {
  entradas: number;
  gastos: number;
  saldo: number;
}

/** A conta armada: entradas, menos gastos, traço duplo, saldo. */
export function ContaDoMes({ entradas, gastos, saldo }: ContaDoMesProps) {
  const negativo = saldo < 0;
  const [inteiro, centavos] = formatNumber(Math.abs(saldo)).split(",");
  const parte = entradas > 0 ? Math.round((gastos / entradas) * 100) : null;

  return (
    <dl className="numero">
      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-lg font-semibold">Entradas</dt>
        <dd className="text-[clamp(1.5rem,6vw,2.5rem)] leading-tight font-bold text-entrada">
          {entradas > 0 && "+"}
          {formatNumber(entradas)}
        </dd>
      </div>
      <div className="flex items-baseline justify-between gap-4 pb-3">
        <dt className="text-lg font-semibold">Gastos</dt>
        <dd className="text-[clamp(1.5rem,6vw,2.5rem)] leading-tight font-bold">
          {gastos > 0 && "−"}
          {formatNumber(gastos)}
        </dd>
      </div>
      <div
        className={`fechado flex flex-wrap items-baseline justify-between gap-x-4 py-3 ${
          negativo ? "text-alerta" : ""
        }`}
      >
        <dt className="text-lg font-semibold">
          Saldo <span className="max-sm:hidden">do mês</span>
        </dt>
        <dd
          className="largo ml-auto text-[clamp(2.75rem,13.5vw,7.25rem)]"
          aria-label={formatCurrency(saldo)}
        >
          {negativo && "−"}
          {inteiro}
          <span className="text-[0.5em] tracking-normal">,{centavos}</span>
        </dd>
      </div>
      <div className="pt-3 text-base font-medium whitespace-normal">
        <dt className="sr-only">Situação</dt>
        <dd className="sm:text-right">
          {negativo ? (
            <span className="inline-flex items-start gap-2 text-left font-semibold text-alerta">
              <TriangleAlertIcon className="mt-0.5 size-5 shrink-0" />
              Os gastos passaram das entradas em {formatCurrency(-saldo)}.
            </span>
          ) : parte !== null ? (
            `${parte}% do que entrou já foi gasto.`
          ) : (
            "Nenhuma entrada registrada neste mês."
          )}
        </dd>
      </div>
    </dl>
  );
}
