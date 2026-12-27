import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import userService from "@/services/userService";
import transactionService from "@/services/transitionService";
import { getItem } from "@/utils/storage";
import { User, Expense, Category } from "@/types";
import { DeleteConfirmationDialog } from "@/components/DeleteConfirmationDialog";

export function useDashboard(categories: Category[]) {
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [activeSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [dashboardData, setDashboardData] = useState<{
    user: User;
    expenses: Expense[];
  } | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const lastRequest = useRef(0);
  const router = useRouter();

  useEffect(() => {
    const currentMonth = new Date().toISOString().slice(0, 7);
    setSelectedMonth(currentMonth);
    setSelectedYear(currentMonth.split("-")[0]);
  }, []);

  useEffect(() => {
    const storedUser = getItem<{ uuid: string; name: string }>("user");
    if (storedUser && storedUser.uuid) {
      setUserId(storedUser.uuid);
    } else {
      toast.error("Entre na sua conta para ver o extrato.");
      router.push("/login");
    }
  }, [router]);

  const fetchDashboard = useCallback(async () => {
    if (!userId || !selectedMonth || !selectedYear) return;

    const request = ++lastRequest.current;
    setIsLoading(true);
    try {
      const formattedMonth = `${selectedYear}-${selectedMonth.split("-")[1]}`;
      const selectedCategoryName =
        selectedCategory !== null
          ? categories.find((category) => category.id === selectedCategory)
              ?.name
          : undefined;

      const data = await userService.getDashboard(userId as string, {
        month: formattedMonth,
        title: activeSearchQuery,
        category: selectedCategoryName || undefined,
      });
      if (request !== lastRequest.current) return;
      setDashboardData(data);
      setHasError(false);
      setIsLoading(false);
    } catch {
      // Sessão vencida (401) já leva ao login em services/api.ts.
      if (request !== lastRequest.current) return;
      setHasError(true);
      setIsLoading(false);
    }
  }, [
    userId,
    selectedYear,
    selectedMonth,
    selectedCategory,
    categories,
    activeSearchQuery,
  ]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleDeleteExpense = (expense: Expense) => {
    setExpenseToDelete(expense);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteExpense = async () => {
    if (!expenseToDelete) return;

    setIsDeleting(true);
    try {
      await transactionService.deleteExpense(expenseToDelete.uuid);
      toast.success("Gasto excluído.");
      fetchDashboard();
      setDeleteDialogOpen(false);
      setExpenseToDelete(null);
    } catch {
      toast.error("Não foi possível excluir o gasto. Tente de novo.");
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDeleteExpense = () => {
    setDeleteDialogOpen(false);
    setExpenseToDelete(null);
  };

  const handlePrint = () => {
    if (!dashboardData) return;

    // O navegador usa o título da página como nome do PDF.
    const title = document.title;
    document.title = `Relatório ${currentMonth} FinançasFáceis`;
    window.print();
    document.title = title;
  };

  const currentMonth = `${selectedYear}-${selectedMonth.split("-")[1]}`;

  return {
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
    deleteConfirmationModal: (
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onConfirm={confirmDeleteExpense}
        onCancel={cancelDeleteExpense}
        expenseTitle={expenseToDelete?.title}
        isLoading={isDeleting}
      />
    ),
  };
}
