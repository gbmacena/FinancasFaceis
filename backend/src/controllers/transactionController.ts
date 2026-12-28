import { Request, Response } from "express";
import transactionService from "../services/transactionService";
import { AuthenticatedRequest } from "../middlewares/auth.middlewares";
import { typeError } from "../types/index";

const transactionController = {
  createEntry: async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const { valueInCents, date } = req.body;

      const entry = await transactionService.createEntry(userId, { valueInCents, date });

      res.status(201).json(entry);
    } catch (error) {
      const customError = error as typeError;
      res.status(customError.statusCode || 500).json({
        message: customError.message || "Error creating entry",
      });
    }
  },
  deleteEntry: async (req: AuthenticatedRequest, res: Response) => {
    try {
      await transactionService.deleteEntry(req.userId, req.params.entryId);

      res.status(200).json({ message: "Entry deleted successfully" });
    } catch (error) {
      const customError = error as typeError;
      if (!customError.statusCode) console.error("Erro interno ao excluir entrada:", error);
      res.status(customError.statusCode || 500).json({
        message: customError.statusCode ? customError.message : "Internal error while deleting entry",
      });
    }
  },
  createExpense: async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;
      const { title, valueInCents, date, categoryId, installments, isRecurring, endDate } = req.body;

      await transactionService.createExpense(userId, {
        title,
        valueInCents,
        date,
        categoryId,
        installments,
        isRecurring,
        endDate,
      });

      res.status(201).json({
        message: "Expense created successfully",
      });
    } catch (error) {
      const customError = error as typeError;
      if (!customError.statusCode) console.error("Erro interno ao criar gasto:", error);
      res.status(customError.statusCode || 500).json({
        message: customError.statusCode ? customError.message : "Internal error while creating expense",
      });
    }
  },
  updateExpense: async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { expenseId } = req.params;
      const { title, valueInCents, date, categoryId } = req.body;

      const updateData: { title?: string; valueInCents?: number; date?: string; categoryId?: number } = {};
      if (title) updateData.title = title;
      if (valueInCents) updateData.valueInCents = valueInCents;
      if (date) updateData.date = date;
      if (categoryId) updateData.categoryId = categoryId;

      await transactionService.updateExpense(req.userId, expenseId, updateData);

      res.status(200).json({
        message: "Expense updated successfully",
      });
    } catch (error) {
      const customError = error as typeError;
      res.status(customError.statusCode || 500).json({
        message: customError.message || "Error updating expense",
      });
    }
  },
  deleteExpense: async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { expenseId } = req.params;

      await transactionService.deleteExpense(req.userId, expenseId);

      res.status(200).json({
        message: "Expense deleted successfully",
      });
    } catch (error) {
      const customError = error as typeError;
      res.status(customError.statusCode || 500).json({
        message: customError.message || "Error deleting expense",
      });
    }
  },
};

export default transactionController;
