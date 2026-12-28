import { Entry, Expense } from "@/types";

const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/** "2026-12" vira "dezembro de 2026". */
export function nomeDoMes(mes: string) {
  const [ano, numero] = mes.split("-");
  return `${MESES[Number(numero) - 1] ?? ""} de ${ano}`;
}

export const comMaiuscula = (texto: string) =>
  texto.charAt(0).toUpperCase() + texto.slice(1);

export const plural = (n: number, um: string, varios: string) =>
  `${n} ${n === 1 ? um : varios}`;

/** Só gasto tem título. */
export const ehGasto = (item: Expense | Entry): item is Expense =>
  "title" in item;

/** A API grava a parcela dentro do título: "Geladeira (Parcela 3/10)". */
export function separarParcela(titulo: string) {
  const partes = titulo.match(/^(.*) \(Parcela (\d+)\/(\d+)\)$/);
  return partes
    ? { titulo: partes[1], parcela: `Parcela ${partes[2]} de ${partes[3]}` }
    : { titulo, parcela: null };
}

/** Devolve ao título novo a parcela que estava no título original. */
export const juntarParcela = (titulo: string, original: string) =>
  titulo + (original.match(/ \(Parcela \d+\/\d+\)$/)?.[0] ?? "");

export const nomeDaCategoria = (gasto: Expense) =>
  gasto.category?.name || "Sem categoria";

export const somarGastos = (gastos: Expense[]) =>
  gastos.reduce((soma, gasto) => soma + Math.abs(gasto.valueInCents), 0);

export const maisRecentesPrimeiro = (gastos: Expense[]) =>
  [...gastos].sort((a, b) => b.date.localeCompare(a.date));

export function totaisPorCategoria(gastos: Expense[]) {
  const totais = new Map<string, number>();
  gastos.forEach((gasto) => {
    const nome = nomeDaCategoria(gasto);
    totais.set(nome, (totais.get(nome) ?? 0) + Math.abs(gasto.valueInCents));
  });
  return [...totais]
    .map(([nome, valor]) => ({ nome, valor }))
    .sort((a, b) => b.valor - a.valor);
}

export const partesDaData = (data: string) => {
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

/** "2026-01" vira "2025-12". */
export function mesAnterior(mes: string) {
  const [ano, numero] = mes.split("-").map(Number);
  return numero === 1
    ? `${ano - 1}-12`
    : `${ano}-${String(numero - 1).padStart(2, "0")}`;
}

export interface Comparacao {
  /** Nome do mês anterior, sem o ano. */
  mes: string;
  /** Mês em andamento: os dois meses contam só até este dia. */
  ateODia: number | null;
  /** Em centavos. Positivo: gastou mais que no mês anterior. */
  diferenca: number;
  porCategoria: Record<string, { antes: number; diferenca: number }>;
}

/** Mês futuro, ou sem gastos no mês anterior, não tem comparação. */
export function compararComAnterior(
  mes: string,
  gastos: Expense[],
  anteriores: Expense[],
  hoje = new Date(),
): Comparacao | null {
  const mesDeHoje = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;
  if (mes > mesDeHoje || anteriores.length === 0) return null;

  const ultimoDia = new Date(
    hoje.getFullYear(),
    hoje.getMonth() + 1,
    0,
  ).getDate();
  const ateODia =
    mes === mesDeHoje && hoje.getDate() < ultimoDia ? hoje.getDate() : null;
  const noPeriodo = (gasto: Expense) =>
    ateODia === null || Number(gasto.date.slice(8, 10)) <= ateODia;

  const agora = gastos.filter(noPeriodo);
  const antes = anteriores.filter(noPeriodo);
  const totaisDeAntes = new Map(
    totaisPorCategoria(antes).map(({ nome, valor }) => [nome, valor]),
  );
  const totaisDeAgora = new Map(
    totaisPorCategoria(agora).map(({ nome, valor }) => [nome, valor]),
  );

  return {
    mes: nomeDoMes(mesAnterior(mes)).split(" ")[0],
    ateODia,
    diferenca: somarGastos(agora) - somarGastos(antes),
    porCategoria: Object.fromEntries(
      totaisPorCategoria(gastos).map(({ nome }) => {
        const valorAntes = totaisDeAntes.get(nome) ?? 0;
        return [
          nome,
          {
            antes: valorAntes,
            diferenca: (totaisDeAgora.get(nome) ?? 0) - valorAntes,
          },
        ];
      }),
    ),
  };
}
