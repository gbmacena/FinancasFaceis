import { ReactNode } from "react";
import { Expense } from "@/types";
import { formatNumber } from "@/utils/formatCurrency";
import { nomeDaCategoria, separarParcela, somarGastos } from "@/utils/extrato";

interface ExtratoTabelaProps {
  gastos: Expense[];
  legenda: string;
  rotuloDoTotal: string;
  marcado?: (gasto: Expense) => boolean;
  acoes?: (gasto: Expense) => ReactNode;
  notas?: Record<string, string>;
}

const partesDaData = (data: string) => {
  const dia = new Date(data);
  const formatar = (opcoes: Intl.DateTimeFormatOptions) =>
    dia
      .toLocaleDateString("pt-BR", { ...opcoes, timeZone: "UTC" })
      .replace(".", "");
  return {
    dia: formatar({ day: "2-digit" }),
    semana: formatar({ weekday: "short" }),
    inteira: formatar({ day: "numeric", month: "long", year: "numeric" }),
  };
};

export function ExtratoTabela({
  gastos,
  legenda,
  rotuloDoTotal,
  marcado,
  acoes,
  notas,
}: ExtratoTabelaProps) {
  // Sem a coluna de notas à vista, o valor é a última coluna.
  const folga = notas ? "max-xl:!pr-(--margem)" : "";

  const total = formatNumber(somarGastos(gastos));

  return (
    <table className="extrato" data-longo={total.length > 9 || undefined}>
      <caption className="sr-only">{legenda}</caption>
      <thead>
        <tr>
          <th scope="col">Dia</th>
          <th scope="col" className="w-full">
            Gasto
          </th>
          <th scope="col" className="max-md:hidden">
            Categoria
          </th>
          {acoes && (
            <th scope="col">
              <span className="sr-only">Ações</span>
            </th>
          )}
          <th scope="col" className={`direita ${folga}`}>
            Valor (R$)
          </th>
          {notas && (
            <th scope="col" className="max-xl:hidden">
              <span className="sr-only">Como funciona</span>
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {gastos.map((gasto, i) => {
          const data = partesDaData(gasto.date);
          const { titulo, parcela } = separarParcela(gasto.title);
          const mesmoDia =
            i > 0 &&
            gastos[i - 1].date.slice(0, 10) === gasto.date.slice(0, 10);
          const nota = notas?.[gasto.uuid];
          return (
            <tr
              key={gasto.uuid}
              data-marcada={marcado?.(gasto) || Boolean(nota) || undefined}
            >
              <td className="numero">
                <time
                  dateTime={gasto.date.slice(0, 10)}
                  className={mesmoDia ? "sr-only" : undefined}
                >
                  <span className="sr-only">{data.inteira}</span>
                  <span aria-hidden="true" className="text-lg font-bold">
                    {data.dia}
                  </span>{" "}
                  <span
                    aria-hidden="true"
                    className="text-sm text-tinta-2 max-md:hidden"
                  >
                    {data.semana}
                  </span>
                </time>
              </td>
              <td className="leading-snug [overflow-wrap:anywhere]">
                <span className="texto-marcado font-semibold md:mr-3">{titulo}</span>
                {parcela && (
                  <span className="text-sm whitespace-nowrap text-tinta-2 max-md:block md:inline-block">
                    {parcela}
                  </span>
                )}
                <span className="block text-sm whitespace-nowrap text-tinta-2 md:hidden">
                  {nomeDaCategoria(gasto)}
                </span>
                {nota && (
                  <span className="mt-1 block pb-1 text-sm xl:hidden">
                    {nota}
                  </span>
                )}
              </td>
              <td className="whitespace-nowrap text-tinta-2 max-md:hidden">
                {nomeDaCategoria(gasto)}
              </td>
              {acoes && (
                <td className="whitespace-nowrap max-md:!px-0">
                  {acoes(gasto)}
                </td>
              )}
              <td className={`direita numero valor font-semibold ${folga}`}>
                −{formatNumber(Math.abs(gasto.valueInCents))}
              </td>
              {notas && (
                <td className="min-w-76 !pl-8 text-[0.9375rem] leading-snug max-xl:hidden">
                  {nota}
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" colSpan={2} className="!py-5 !text-base !text-tinta">
            {rotuloDoTotal}
          </th>
          <td className="max-md:hidden" />
          {acoes && <td />}
          <td className={`direita numero valor-total font-extrabold ${folga}`}>
            <span className="fechado inline-block py-1">−{total}</span>
          </td>
          {notas && <td className="max-xl:hidden" />}
        </tr>
      </tfoot>
    </table>
  );
}
