"use client";

import { useState } from "react";
import { DashboardCharts, type Destaque } from "@/components/DashboardCharts";
import { DashboardError } from "@/components/DashboardError";
import { DashboardExpenses } from "@/components/DashboardExpenses";
import { DashboardFilters } from "@/components/DashboardFilters";
import { DashboardHeader } from "@/components/DashboardHeader";
import { DashboardSkeleton } from "@/components/DashboardSkeleton";
import { DashboardSummary } from "@/components/DashboardSummary";
import { RelatorioImpresso } from "@/components/RelatorioImpresso";
import { useCategories } from "@/hooks/useCategories";
import { useDashboard } from "@/hooks/useDashboard";

export default function DashboardPage() {
  const categories = useCategories();
  const [destaque, setDestaque] = useState<Destaque>(null);
  const {
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    selectedCategory,
    setSelectedCategory,
    currentMonth,
    dashboardData,
    isLoading,
    hasError,
    fetchDashboard,
    handleDeleteExpense,
    handlePrint,
    activeSearchQuery,
    deleteConfirmationModal,
  } = useDashboard(categories);

  const hasActiveFilters =
    activeSearchQuery.trim() !== "" || selectedCategory !== null;
  const categoria = categories.find((c) => c.id === selectedCategory)?.name;
  const carregando = !dashboardData && !hasError;
  const mostrarGraficos =
    !hasError &&
    !hasActiveFilters &&
    dashboardData !== null &&
    dashboardData.expenses.length > 0;

  return (
    <>
      <div className="min-h-dvh pb-16 print:hidden">
        <DashboardHeader onTransactionAdded={fetchDashboard} />

        <main className="mx-auto max-w-[1320px] xl:px-6">
          {selectedMonth && (
            <DashboardFilters
              selectedYear={selectedYear}
              setSelectedYear={setSelectedYear}
              selectedMonth={selectedMonth}
              setSelectedMonth={setSelectedMonth}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              categories={categories}
            />
          )}

          <div
            className={`grid grid-cols-[minmax(0,1fr)] items-start gap-10 ${
              mostrarGraficos || carregando
                ? "lg:grid-cols-[minmax(0,1fr)_20rem]"
                : ""
            }`}
          >
            {hasError ? (
              <DashboardError tentando={isLoading} onTentar={fetchDashboard} />
            ) : !dashboardData ? (
              <DashboardSkeleton />
            ) : (
              <div
                className={`folha transition-opacity ${isLoading ? "opacity-60" : ""}`}
                aria-busy={isLoading}
              >
                <DashboardSummary
                  user={dashboardData.user}
                  mes={currentMonth}
                />
                <div className="picote" />
                <DashboardExpenses
                  expenses={dashboardData.expenses}
                  mes={currentMonth}
                  categoria={categoria}
                  destaque={destaque}
                  onEdit={fetchDashboard}
                  onRemove={handleDeleteExpense}
                  onPrint={handlePrint}
                  onLimparCategoria={() => setSelectedCategory(null)}
                />
              </div>
            )}

            {mostrarGraficos && (
              <aside
                aria-label="Gráficos do mês"
                className="grid grid-cols-[minmax(0,1fr)] gap-10 px-[calc(var(--tira)+var(--margem))] lg:px-0 lg:pt-7 lg:pr-6 xl:pr-0 lg:[@media(min-height:850px)]:sticky lg:[@media(min-height:850px)]:top-16"
              >
                <DashboardCharts
                  expenses={dashboardData.expenses}
                  destaque={destaque}
                  onDestaque={setDestaque}
                />
              </aside>
            )}
          </div>
        </main>
        {deleteConfirmationModal}
      </div>

      {dashboardData && !hasError && (
        <RelatorioImpresso
          user={dashboardData.user}
          expenses={dashboardData.expenses}
          mes={currentMonth}
          categoria={categoria}
        />
      )}
    </>
  );
}
