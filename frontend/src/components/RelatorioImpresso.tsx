import { Expense, User } from "@/types";
import { Logo } from "@/components/Logo";
import { formatNumber } from "@/utils/formatCurrency";
import {
  comMaiuscula,
  maisRecentesPrimeiro,
  nomeDaCategoria,
  nomeDoMes,
  plural,
  somarGastos,
  totaisPorCategoria,
} from "@/utils/extrato";

interface RelatorioImpressoProps {
  user: User;
  expenses: Expense[];
  mes: string;
  categoria?: string;
}

const dia = (data: string) =>
  new Date(data).toLocaleDateString("pt-BR", { timeZone: "UTC" });

const LINHAS_COM_O_TOTAL = 5;

/** Zero sai sem sinal, como na tela. */
const comSinal = (sinal: string, valor: number) =>
  `${valor > 0 ? sinal : ""}${formatNumber(valor)}`;

/** Só existe no papel: aparece com @media print. */
export function RelatorioImpresso({
  user,
  expenses,
  mes,
  categoria,
}: RelatorioImpressoProps) {
  const total = somarGastos(expenses);
  const conta = [
    ["Entradas", comSinal("+", user.incomeInCents)],
    ["Gastos", comSinal("−", Math.abs(user.expensesInCents))],
  ];

  return (
    <div className="hidden text-[10pt] leading-snug text-black print:block">
      <header className="flex items-start justify-between border-b-2 border-black pb-3">
        <div>
          <h1 className="largo text-[22pt]">{comMaiuscula(nomeDoMes(mes))}</h1>
          <p className="mt-2">
            Relatório de gastos de {user.name}
            {categoria && `. Só a categoria ${categoria}`}
          </p>
        </div>
        <div className="text-right">
          <Logo className="text-[12pt]" />
          <p className="mt-1">
            Gerado em {new Date().toLocaleDateString("pt-BR")}
          </p>
        </div>
      </header>

      <div className="numero grid grid-cols-2 gap-x-12 py-3">
        <section>
          <h2 className="mb-1 text-[12pt] font-bold">Conta do mês (R$)</h2>
          <dl>
            {conta.map(([nome, valor]) => (
              <div key={nome} className="flex justify-between py-1 text-[12pt]">
                <dt>{nome}</dt>
                <dd className="font-semibold">{valor}</dd>
              </div>
            ))}
            <div className="mt-1 flex items-baseline justify-between border-t-2 border-b-[5px] border-black py-2 [border-bottom-style:double]">
              <dt className="text-[12pt]">Saldo do mês</dt>
              <dd
                className={`largo ${Math.abs(user.balanceInCents) < 1e7 ? "text-[24pt]" : "text-[15pt]"}`}
              >
                {user.balanceInCents < 0 && "−"}
                {formatNumber(Math.abs(user.balanceInCents))}
              </dd>
            </div>
          </dl>
        </section>
        <section>
          <h2 className="mb-1 text-[12pt] font-bold">
            Gastos por categoria (R$)
          </h2>
          <dl>
            {totaisPorCategoria(expenses).map(({ nome, valor }) => (
              <div
                key={nome}
                className="flex justify-between border-b border-neutral-300 py-0.5"
              >
                <dt>{nome}</dt>
                <dd>{formatNumber(valor)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="border-y-2 border-black text-left">
            <th className="py-1.5 pr-4 pl-1">Data</th>
            <th className="w-full py-1.5 pr-4">Gasto</th>
            <th className="py-1.5 pr-4">Categoria</th>
            <th className="py-1.5 pr-1 text-right whitespace-nowrap">
              Valor (R$)
            </th>
          </tr>
        </thead>
        <tbody>
          {maisRecentesPrimeiro(expenses)
            .reverse()
            .map((gasto, i) => (
              <tr
                key={gasto.uuid}
                className={`break-inside-avoid border-b border-neutral-300 odd:bg-[#e6f3e8] [print-color-adjust:exact] ${
                  // As últimas linhas viram a página junto com o total.
                  i > expenses.length - LINHAS_COM_O_TOTAL
                    ? "break-before-avoid"
                    : ""
                }`}
              >
                <td className="numero py-1 pr-4 pl-1">{dia(gasto.date)}</td>
                <td className="py-1 pr-4">{gasto.title}</td>
                <td className="py-1 pr-4 whitespace-nowrap">
                  {nomeDaCategoria(gasto)}
                </td>
                <td className="numero py-1 pr-1 text-right font-semibold">
                  −{formatNumber(Math.abs(gasto.valueInCents))}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
      <div className="numero mt-2 flex break-inside-avoid break-before-avoid items-baseline justify-between border-b-[5px] border-black px-1 py-1 text-[13pt] font-bold [border-bottom-style:double]">
        <span>
          {categoria ? `Total em ${categoria}` : "Total de gastos"} (
          {plural(expenses.length, "gasto", "gastos")})
        </span>
        <span>{comSinal("−", total)}</span>
      </div>
      <p className="mt-2 break-before-avoid">
        As entradas aparecem somadas na conta do mês. Esta lista mostra só os
        gastos.
      </p>
    </div>
  );
}
