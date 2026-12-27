"use client";

import { nomeDoMes } from "@/utils/extrato";

const months = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
].map((label, i) => ({ value: String(i + 1).padStart(2, "0"), label }));

interface MonthSelectorProps {
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
}

export function MonthSelector({
  selectedMonth,
  onSelectMonth,
}: MonthSelectorProps) {
  const currentYear = selectedMonth.split("-")[0];

  return (
    <div
      role="group"
      aria-label="Mês"
      className="grid grid-cols-6 md:grid-cols-12"
    >
      {months.map((month) => {
        const monthValue = `${currentYear}-${month.value}`;
        return (
          <button
            key={month.value}
            type="button"
            aria-pressed={selectedMonth === monthValue}
            aria-label={nomeDoMes(monthValue).split(" ")[0]}
            onClick={() => onSelectMonth(monthValue)}
            className="opcao min-h-12"
          >
            {month.label}
          </button>
        );
      })}
    </div>
  );
}
