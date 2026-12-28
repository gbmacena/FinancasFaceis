import { Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Entry } from "@/types";
import { nomeDoMes, partesDaData, plural } from "@/utils/extrato";
import { formatCurrency, formatNumber } from "@/utils/formatCurrency";

interface DashboardEntriesProps {
  entries: Entry[];
  mes: string;
  onRemove: (entry: Entry) => void;
}

export function DashboardEntries({
  entries,
  mes,
  onRemove,
}: DashboardEntriesProps) {
  if (entries.length === 0) return null;

  const total = formatNumber(
    entries.reduce((soma, entrada) => soma + entrada.valueInCents, 0),
  );

  return (
    <section aria-labelledby="entradas">
      <div className="picote" />
      <h2
        id="entradas"
        tabIndex={-1}
        className="margem flex min-h-17 items-center py-3 text-lg font-bold"
      >
        {plural(entries.length, "entrada", "entradas")}
      </h2>
      <table className="extrato" data-longo={total.length > 9 || undefined}>
        <caption className="sr-only">
          Entradas de {nomeDoMes(mes)}, da mais recente à mais antiga
        </caption>
        <thead>
          <tr>
            <th scope="col" className="w-full">
              Dia
            </th>
            <th scope="col">
              <span className="sr-only">Ações</span>
            </th>
            <th scope="col" className="direita">
              Valor (R$)
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entrada) => {
            const data = partesDaData(entrada.date);
            return (
              <tr key={entrada.uuid}>
                <td className="numero">
                  <time dateTime={entrada.date.slice(0, 10)}>
                    <span className="sr-only">{data.inteira}</span>
                    <span aria-hidden="true" className="text-lg font-bold">
                      {data.dia}
                    </span>{" "}
                    <span aria-hidden="true" className="text-sm text-tinta-2">
                      {data.semana}
                    </span>
                  </time>
                </td>
                <td className="max-md:!px-0">
                  <Button
                    id={`excluir-${entrada.uuid}`}
                    variant="icon"
                    onClick={() => onRemove(entrada)}
                    title="Excluir"
                    aria-label={`Excluir entrada de ${formatCurrency(entrada.valueInCents)}, ${data.inteira}`}
                  >
                    <Trash2Icon className="size-[1.125rem]" />
                  </Button>
                </td>
                <td className="direita numero valor font-semibold text-entrada">
                  +{formatNumber(entrada.valueInCents)}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th
              scope="row"
              colSpan={2}
              className="!py-5 !text-base !text-tinta"
            >
              Total de entradas
            </th>
            <td className="direita numero valor-total font-extrabold text-entrada">
              <span className="fechado inline-block py-1">+{total}</span>
            </td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
