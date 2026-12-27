import { CSSProperties } from "react";
import { TriangleAlertIcon } from "lucide-react";
import type { Comparacao } from "@/utils/extrato";
import { formatCurrency, formatNumber } from "@/utils/formatCurrency";

interface ContaDoMesProps {
  entradas: number;
  gastos: number;
  saldo: number;
  comparacao?: Comparacao | null;
}

function frase({ mes, ateODia, diferenca }: Comparacao) {
  const quanto =
    diferenca === 0
      ? "o mesmo"
      : `${formatCurrency(Math.abs(diferenca))} a ${diferenca > 0 ? "mais" : "menos"}`;
  return ateODia === null
    ? `Você gastou ${quanto} que em ${mes}.`
    : `Até o dia ${ateODia}, você gastou ${quanto} que no mesmo período de ${mes}.`;
}

/** Largura do saldo em `em`, para o número caber na folha com qualquer valor. */
const larguraEmEm = (inteiro: string, negativo: boolean) => {
  const pontos = inteiro.split(".").length - 1;
  const algarismos = inteiro.length - pontos;
  return algarismos * 0.76 + pontos * 0.34 + (negativo ? 0.7 : 0) + 1.05;
};

/** A conta armada: entradas, menos gastos, traço duplo, saldo. */
export function ContaDoMes({
  entradas,
  gastos,
  saldo,
  comparacao,
}: ContaDoMesProps) {
  const negativo = saldo < 0;
  const [inteiro, centavos] = formatNumber(Math.abs(saldo)).split(",");
  const parte = entradas > 0 ? Math.round((gastos / entradas) * 100) : null;

  return (
    <dl
      className="conta numero"
      style={{ "--saldo-em": larguraEmEm(inteiro, negativo) } as CSSProperties}
    >
      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-lg font-semibold">Entradas</dt>
        <dd className="conta-parcela leading-tight font-bold text-entrada">
          {entradas > 0 && "+"}
          {formatNumber(entradas)}
        </dd>
      </div>
      <div className="flex items-baseline justify-between gap-4 pb-3">
        <dt className="text-lg font-semibold">Gastos</dt>
        <dd className="conta-parcela leading-tight font-bold">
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
          className="largo conta-saldo ml-auto"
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
        {comparacao && <dd className="sm:text-right">{frase(comparacao)}</dd>}
      </div>
    </dl>
  );
}
