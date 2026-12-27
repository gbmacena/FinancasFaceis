import { Expense } from "@/types";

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

/** A API grava a parcela dentro do título: "Geladeira (Parcela 3/10)". */
export function separarParcela(titulo: string) {
  const partes = titulo.match(/^(.*) \(Parcela (\d+)\/(\d+)\)$/);
  return partes
    ? { titulo: partes[1], parcela: `Parcela ${partes[2]} de ${partes[3]}` }
    : { titulo, parcela: null };
}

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
