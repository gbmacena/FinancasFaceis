import api from "./api";
import { Expense } from "@/types";

const transactionService = {
  createEntry: async (
    userId: string,
    entryData: Pick<Expense, "valueInCents" | "date">
  ): Promise<{ message: string }> => {
    const response = await api.post(
      `/api/transactions/${userId}/entries`,
      entryData
    );
    return response.data;
  },

  deleteEntry: async (entryId: string): Promise<{ message: string }> => {
    const response = await api.delete(`/api/transactions/entries/${entryId}`);
    return response.data;
  },

  updateExpense: async (
    expenseId: string,
    expenseData: Pick<Expense, "title" | "valueInCents" | "date"> & {
      categoryId?: number;
    }
  ): Promise<{ message: string }> => {
    const response = await api.put(
      `/api/transactions/expenses/${expenseId}`,
      expenseData
    );
    return response.data;
  },

  deleteExpense: async (expenseId: string): Promise<{ message: string }> => {
    const response = await api.delete(
      `/api/transactions/expenses/${expenseId}`
    );
    return response.data;
  },

  createExpense: async (
    userId: string,
    expenseData: Omit<Expense, "uuid" | "category"> & {
      categoryId?: number;
    }
  ): Promise<{ message: string }> => {
    const response = await api.post(
      `/api/transactions/${userId}/expenses`,
      expenseData
    );
    return response.data;
  },
};

export default transactionService;
