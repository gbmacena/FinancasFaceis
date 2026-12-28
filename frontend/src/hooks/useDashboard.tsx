import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import userService from "@/services/userService";
import transactionService from "@/services/transitionService";
import { getItem } from "@/utils/storage";
import { User, Entry, Expense, Category } from "@/types";
import {
  type Comparacao,
  compararComAnterior,
  ehGasto,
  mesAnterior,
} from "@/utils/extrato";
import { DeleteConfirmationDialog } from "@/components/DeleteConfirmationDialog";
import { EditExpenseDialog } from "@/components/EditExpenseDialog";

export function useDashboard(categories: Category[]) {
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [activeSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [dashboardData, setDashboardData] = useState<{
    month: string;
    category: string | undefined;
    user: User;
    entries: Entry[];
    expenses: Expense[];
    comparacao: Comparacao | null;
  } | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<Expense | Entry | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null);
  // Cada abertura monta o formulário de novo, com os dados do gasto.
  const [editCount, setEditCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSlow, setIsSlow] = useState(false);
  const [hasError, setHasError] = useState(false);
  const lastRequest = useRef(0);
  const rowGoneRef = useRef(false);
  const router = useRouter();

  useEffect(() => {
    // Pela data local: em UTC, o mês vira às 21h no Brasil.
    const hoje = new Date();
    const currentMonth = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;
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

    // Só a última busca vale: respostas atrasadas são descartadas.
    const request = ++lastRequest.current;
    setIsLoading(true);
    try {
      const formattedMonth = `${selectedYear}-${selectedMonth.split("-")[1]}`;
      const selectedCategoryName =
        selectedCategory !== null
          ? categories.find((category) => category.id === selectedCategory)
              ?.name
          : undefined;

      const [data, anterior] = await Promise.all([
        userService.getDashboard(userId, {
          month: formattedMonth,
          title: activeSearchQuery,
          category: selectedCategoryName || undefined,
        }),
        // Se só o mês anterior falhar, o extrato aparece sem a comparação.
        selectedCategoryName
          ? null
          : userService
              .getDashboard(userId, { month: mesAnterior(formattedMonth) })
              .catch(() => null),
      ]);
      if (request !== lastRequest.current) return;
      setDashboardData({
        ...data,
        month: formattedMonth,
        category: selectedCategoryName,
        comparacao:
          anterior &&
          compararComAnterior(formattedMonth, data.expenses, anterior.expenses),
      });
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

  // Demorou? Troca a folha antiga pelo esqueleto. Resposta rápida não pisca.
  useEffect(() => {
    setIsSlow(false);
    if (!isLoading) return;
    const timer = setTimeout(() => setIsSlow(true), 300);
    return () => clearTimeout(timer);
  }, [isLoading, selectedMonth, selectedYear, selectedCategory]);

  const selectedMonthKey = `${selectedYear}-${selectedMonth.split("-")[1]}`;
  const selectedCategoryName = categories.find(
    (category) => category.id === selectedCategory,
  )?.name;
  // Os números na tela são de outro mês ou de outra categoria.
  const isStale =
    dashboardData !== null &&
    (dashboardData.month !== selectedMonthKey ||
      dashboardData.category !== selectedCategoryName);

  const handleDelete = (item: Expense | Entry) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;

    const gasto = ehGasto(itemToDelete);
    setIsDeleting(true);
    try {
      if (gasto) await transactionService.deleteExpense(itemToDelete.uuid);
      else await transactionService.deleteEntry(itemToDelete.uuid);
      toast.success(gasto ? "Gasto excluído." : "Entrada excluída.");
      fetchDashboard();
      rowGoneRef.current = true;
      setDeleteDialogOpen(false);
    } catch {
      toast.error(
        `Não foi possível excluir ${gasto ? "o gasto" : "a entrada"}. Tente de novo.`,
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditExpense = (expense: Expense) => {
    setExpenseToEdit(expense);
    setEditCount((n) => n + 1);
    setEditDialogOpen(true);
  };

  const handleEdited = (mes: string) => {
    fetchDashboard();
    // Com filtro, trocar a categoria também tira a linha da lista.
    rowGoneRef.current =
      mes !== dashboardData?.month || Boolean(dashboardData.category);
    setEditDialogOpen(false);
  };

  // A linha continua na lista: o foco volta ao botão dela. A linha sumiu: o
  // foco vai para o título da lista. Sem mais entradas, a lista delas some.
  const devolverFoco = (event: Event, botao: string, lista: string) => {
    event.preventDefault();
    const destino = rowGoneRef.current ? lista : botao;
    rowGoneRef.current = false;
    (
      document.getElementById(destino) ?? document.getElementById("gastos")
    )?.focus();
  };

  const listaDoExcluido =
    itemToDelete &&
    !ehGasto(itemToDelete) &&
    (dashboardData?.entries.some(({ uuid }) => uuid !== itemToDelete.uuid) ??
      false)
      ? "entradas"
      : "gastos";

  const handlePrint = () => {
    if (!dashboardData || isStale) return;

    // O navegador usa o título da página como nome do PDF.
    const title = document.title;
    document.title = `Relatório ${dashboardData.month} FinançasFáceis`;
    window.print();
    document.title = title;
  };

  return {
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    selectedCategory,
    setSelectedCategory,
    dashboardData,
    isLoading,
    isStale,
    showSkeleton: !dashboardData || (isStale && isSlow),
    hasError,
    fetchDashboard,
    handleDelete,
    handleEditExpense,
    handlePrint,
    activeSearchQuery,
    deleteConfirmationModal: (
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteDialogOpen(false)}
        onClosed={(event) =>
          devolverFoco(event, `excluir-${itemToDelete?.uuid}`, listaDoExcluido)
        }
        item={itemToDelete}
        isLoading={isDeleting}
      />
    ),
    editModal: expenseToEdit && (
      <EditExpenseDialog
        key={editCount}
        gasto={expenseToEdit}
        categorias={categories}
        open={editDialogOpen}
        onCancel={() => setEditDialogOpen(false)}
        onSaved={handleEdited}
        onClosed={(event) =>
          devolverFoco(event, `editar-${expenseToEdit.uuid}`, "gastos")
        }
      />
    ),
  };
}
