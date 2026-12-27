"use client";

import { MonthSelector } from "@/components/MonthSelector";
import { Category } from "@/types";

interface DashboardFiltersProps {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  selectedCategory: number | null;
  setSelectedCategory: (category: number | null) => void;
  categories: Category[];
}

// De 2023 até onde chegam as parcelas e a recorrência: 5 anos à frente.
const AVAILABLE_YEARS = Array.from(
  { length: new Date().getFullYear() + 5 - 2023 + 1 },
  (_, i) => String(2023 + i),
);

export function DashboardFilters({
  selectedYear,
  setSelectedYear,
  selectedMonth,
  setSelectedMonth,
  selectedCategory,
  setSelectedCategory,
  categories,
}: DashboardFiltersProps) {
  return (
    <div className="grid grid-cols-[5.5rem_1fr] max-[359px]:grid-cols-1 sm:grid-cols-[7rem_1fr] gap-x-3 gap-y-3 px-[calc(var(--tira)+var(--margem))] pb-5 xl:grid-cols-[7rem_1fr_15rem] xl:gap-x-6 xl:px-0">
      <div>
        <label htmlFor="filtro-ano" className="sr-only">
          Ano
        </label>
        <select
          id="filtro-ano"
          className="campo font-semibold"
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
        >
          {AVAILABLE_YEARS.map((year) => (
            <option key={year}>{year}</option>
          ))}
        </select>
      </div>
      <div className="max-xl:order-last min-[360px]:max-xl:col-span-2">
        <MonthSelector
          selectedMonth={selectedMonth}
          onSelectMonth={setSelectedMonth}
        />
      </div>
      <div>
        <label htmlFor="filtro-categoria" className="sr-only">
          Categoria
        </label>
        <select
          id="filtro-categoria"
          className={`campo font-semibold ${selectedCategory !== null ? "!bg-marca" : ""}`}
          value={selectedCategory ?? 0}
          onChange={(e) => setSelectedCategory(Number(e.target.value) || null)}
        >
          <option value={0}>Todas as categorias</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
