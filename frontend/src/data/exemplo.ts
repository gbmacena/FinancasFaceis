import { Expense } from "@/types";

/* Dados de exemplo da página inicial e das telas de entrada. */

const gasto = (
  uuid: string,
  title: string,
  value: number,
  date: string,
  categoria: string,
): Expense => ({
  uuid,
  title,
  value,
  date: `${date}T00:00:00.000Z`,
  category: { name: categoria },
});

export const EXEMPLO_ENTRADAS = 5480;

export const EXEMPLO_DEZEMBRO: Expense[] = [
  gasto("ceia", "Ceia de Natal", 328.17, "2026-12-23", "Alimentação"),
  gasto("restaurante", "Restaurante", 146.5, "2026-12-19", "Alimentação"),
  gasto(
    "aplicativo",
    "Transporte por aplicativo",
    27.43,
    "2026-12-19",
    "Transporte",
  ),
  gasto("geladeira", "Geladeira (Parcela 3/10)", 329, "2026-12-12", "Compras"),
  gasto("cinema", "Cinema", 72, "2026-12-12", "Entretenimento"),
  gasto("farmacia", "Farmácia", 64.75, "2026-12-08", "Saúde"),
  gasto("aluguel", "Aluguel", 1650, "2026-12-05", "Outros"),
  gasto("mercado", "Mercado do mês", 712.48, "2026-12-05", "Alimentação"),
];

export const EXEMPLO_JANEIRO: Expense[] = [
  gasto(
    "geladeira-4",
    "Geladeira (Parcela 4/10)",
    329,
    "2027-01-12",
    "Compras",
  ),
  gasto("aluguel-1", "Aluguel", 1650, "2027-01-05", "Outros"),
];

export const NOTAS_DO_EXEMPLO: Record<string, string> = {
  geladeira:
    "Compra parcelada. Você lança uma vez e cada parcela cai no seu mês.",
  aluguel: "Gasto recorrente. Repete todo mês até a data que você escolher.",
};
