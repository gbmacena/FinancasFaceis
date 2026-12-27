import { Expense } from "@/types";

/* Dados de exemplo da página inicial e das telas de entrada. Valores em centavos. */

const gasto = (
  uuid: string,
  title: string,
  valueInCents: number,
  date: string,
  categoria: string,
): Expense => ({
  uuid,
  title,
  valueInCents,
  date: `${date}T00:00:00.000Z`,
  category: { name: categoria },
});

export const EXEMPLO_ENTRADAS = 548000;

export const EXEMPLO_DEZEMBRO: Expense[] = [
  gasto("ceia", "Ceia de Natal", 32817, "2026-12-23", "Alimentação"),
  gasto("restaurante", "Restaurante", 14650, "2026-12-19", "Alimentação"),
  gasto(
    "aplicativo",
    "Transporte por aplicativo",
    2743,
    "2026-12-19",
    "Transporte",
  ),
  gasto("geladeira", "Geladeira (Parcela 3/10)", 32900, "2026-12-12", "Compras"),
  gasto("cinema", "Cinema", 7200, "2026-12-12", "Entretenimento"),
  gasto("farmacia", "Farmácia", 6475, "2026-12-08", "Saúde"),
  gasto("aluguel", "Aluguel", 165000, "2026-12-05", "Outros"),
  gasto("mercado", "Mercado do mês", 71248, "2026-12-05", "Alimentação"),
];

export const EXEMPLO_JANEIRO: Expense[] = [
  gasto(
    "geladeira-4",
    "Geladeira (Parcela 4/10)",
    32900,
    "2027-01-12",
    "Compras",
  ),
  gasto("aluguel-1", "Aluguel", 165000, "2027-01-05", "Outros"),
];

export const NOTAS_DO_EXEMPLO: Record<string, string> = {
  geladeira:
    "Compra parcelada. Você lança uma vez e cada parcela cai no seu mês.",
  aluguel: "Gasto recorrente. Repete todo mês até a data que você escolher.",
};
