"use client";

import { DashboardCharts, type Destaque } from "@/components/DashboardCharts";
import { DashboardEntries } from "@/components/DashboardEntries";
import { DashboardError } from "@/components/DashboardError";
import { DashboardExpenses } from "@/components/DashboardExpenses";
import { DashboardFilters } from "@/components/DashboardFilters";
import { DashboardHeader } from "@/components/DashboardHeader";
import { DashboardSkeleton } from "@/components/DashboardSkeleton";
import { DashboardSummary } from "@/components/DashboardSummary";
import { RelatorioImpresso } from "@/components/RelatorioImpresso";
import { useCategories } from "@/hooks/useCategories";
import { useDashboard } from "@/hooks/useDashboard";
import { useDestaque } from "@/hooks/useDestaque";

export default function DashboardPage() {
  const categories = useCategories();
  const { destaque, fixado, setPassando, escolher } = useDestaque();
  const {
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    selectedCategory,
    setSelectedCategory,
    dashboardData,
    isLoading,
    isStale,
    showSkeleton,
    hasError,
    fetchDashboard,
    handleDelete,
    handleEditExpense,
    handlePrint,
    activeSearchQuery,
    deleteConfirmationModal,
    editModal,
  } = useDashboard(categories);

  const hasActiveFilters =
    activeSearchQuery.trim() !== "" || dashboardData?.category !== undefined;
  const carregando = showSkeleton && !hasError;
  const mostrarGraficos =
    !hasError &&
    !showSkeleton &&
    !hasActiveFilters &&
    dashboardData !== null &&
    dashboardData.expenses.length > 0;

  const handleEscolher = (novo: NonNullable<Destaque>) => {
    // Em uma coluna só, o extrato está fora da vista: leva até a linha marcada.
    if (escolher(novo) && window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() =>
        document
          .querySelector('.extrato tr[data-marcada="true"]')
          ?.scrollIntoView({ block: "center" }),
      );
    }
  };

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
            ) : showSkeleton || !dashboardData ? (
              <DashboardSkeleton />
            ) : (
              <div
                className={`folha transition-opacity ${isLoading ? "opacity-60" : ""}`}
                aria-busy={isLoading}
              >
                <DashboardSummary
                  user={dashboardData.user}
                  mes={dashboardData.month}
                  comparacao={dashboardData.comparacao}
                />
                <div className="picote" />
                <DashboardExpenses
                  expenses={dashboardData.expenses}
                  mes={dashboardData.month}
                  categoria={dashboardData.category}
                  destaque={mostrarGraficos ? destaque : null}
                  desatualizado={isStale}
                  onEdit={handleEditExpense}
                  onRemove={handleDelete}
                  onPrint={handlePrint}
                  onLimparCategoria={() => setSelectedCategory(null)}
                />
                {!dashboardData.category && (
                  <DashboardEntries
                    entries={dashboardData.entries}
                    mes={dashboardData.month}
                    onRemove={handleDelete}
                  />
                )}
              </div>
            )}

            {mostrarGraficos && (
              <aside
                aria-label="Gráficos do mês"
                className="grid grid-cols-[minmax(0,1fr)] gap-10 px-[calc(var(--tira)+var(--margem))] lg:px-0 lg:pt-7 lg:pr-[calc(var(--tira)+var(--margem))] xl:pr-0 lg:[@media(min-height:850px)]:sticky lg:[@media(min-height:850px)]:top-16"
              >
                <DashboardCharts
                  expenses={dashboardData.expenses}
                  comparacao={dashboardData.comparacao}
                  destaque={destaque}
                  fixado={fixado}
                  onDestaque={setPassando}
                  onEscolher={handleEscolher}
                />
              </aside>
            )}
          </div>
        </main>
        {deleteConfirmationModal}
        {editModal}
      </div>

      {dashboardData && !hasError && !isStale && (
        <RelatorioImpresso
          user={dashboardData.user}
          expenses={dashboardData.expenses}
          mes={dashboardData.month}
          categoria={dashboardData.category}
        />
      )}
    </>
  );
}
