import { prisma } from "../utils/prisma";
import { splitInstallments } from "../utils/installments";
import { createError } from "../utils/customError";
import { CreateExpenseData, typeError } from "../types/index";
import { EntryData, UpdateExpenseData, CreateExpenseResponse } from "../types/index";

const transactionService = {
  createEntry: async (userId: string, data: EntryData) => {
    try {
      const user = await prisma.user.findUnique({ where: { uuid: userId } });

      if (!user) {
        throw createError("User not found", 404);
      }

      if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
        throw createError("Invalid date format. Expected format: YYYY-MM-DD", 400);
      }

      await prisma.entries.create({
        data: {
          valueInCents: data.valueInCents,
          date: new Date(data.date),
          userId: user.id,
        },
      });

      return { message: "Entry created successfully" };
    } catch (error) {
      const customError = error as typeError;
      if (customError.statusCode) {
        throw customError;
      }
      throw createError("Internal error while creating entry", 500);
    }
  },
  deleteEntry: async (userId: number, entryUuid: string) => {
    // O dono entra no filtro: entrada de outra pessoa é como se não existisse.
    const { count } = await prisma.entries.deleteMany({ where: { uuid: entryUuid, userId } });
    if (count === 0) throw createError("Entry not found", 404);
  },
  createExpense: async (userId: string, expenseData: CreateExpenseData): Promise<CreateExpenseResponse | void> => {
    const user = await prisma.user.findUnique({ where: { uuid: userId } });
    if (!user) throw createError("User not found", 404);

    if (expenseData.categoryId) {
      const categoryExists = await prisma.category.findUnique({ where: { id: expenseData.categoryId } });
      if (!categoryExists) throw createError("Category not exists", 404);
    }

    if (expenseData.isRecurring) {
      if (!expenseData.endDate) {
        throw createError("End date is required for recurring expenses", 400);
      }

      const startDate = new Date(expenseData.date);
      const endDate = new Date(expenseData.endDate);

      if (startDate > endDate) {
        throw createError("Start date cannot be after end date", 400);
      }

      const recurringExpenses = [];
      const startDay = startDate.getUTCDate();
      const startMonth = startDate.getUTCMonth();
      const startYear = startDate.getUTCFullYear();

      let currentMonth = startMonth;
      let currentYear = startYear;

      while (true) {
        const lastDayOfMonth = new Date(Date.UTC(currentYear, currentMonth + 1, 0)).getUTCDate();
        const day = Math.min(startDay, lastDayOfMonth);

        const currentDate = new Date(Date.UTC(currentYear, currentMonth, day));

        if (currentDate > endDate) break;

        recurringExpenses.push({
          title: expenseData.title,
          valueInCents: expenseData.valueInCents,
          date: currentDate,
          userId: user.id,
          categoryId: expenseData.categoryId || null,
        });

        currentMonth += 1;
        if (currentMonth > 11) {
          currentMonth = 0;
          currentYear += 1;
        }
      }

      await prisma.$transaction(async (tx) => {
        const recurringExpense = await tx.recurringExpense.create({
          data: {
            userId: user.id,
            title: expenseData.title,
            valueInCents: expenseData.valueInCents,
            categoryId: expenseData.categoryId || null,
            nextDueDate: startDate,
            endDate: endDate,
            frequency: "monthly",
          },
        });

        await tx.expense.createMany({
          data: recurringExpenses.map((expense) => ({ ...expense, recurringExpenseId: recurringExpense.id })),
        });
      });

      return;
    }

    if (expenseData.installments && expenseData.installments > 1) {
      const total = expenseData.installments;
      const values = splitInstallments(expenseData.valueInCents, total);
      const installments: Array<{
        title: string;
        valueInCents: number;
        date: Date;
        userId: number;
        categoryId: number | null;
      }> = [];

      const initial = new Date(expenseData.date);
      const startDay = initial.getUTCDate();
      const startMonth = initial.getUTCMonth();
      const startYear = initial.getUTCFullYear();

      for (let i = 0; i < total; i++) {
        const linearMonth = startMonth + i;
        const year = startYear + Math.floor(linearMonth / 12);
        const month = linearMonth % 12;

        const lastDayOfMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
        const day = Math.min(startDay, lastDayOfMonth);

        const date = new Date(Date.UTC(year, month, day));

        installments.push({
          title: `${expenseData.title} (Parcela ${i + 1}/${total})`,
          valueInCents: values[i],
          date,
          userId: user.id,
          categoryId: expenseData.categoryId ?? null,
        });
      }

      await prisma.$transaction(
        installments.map(({ title, valueInCents, date, ...owner }) =>
          prisma.expense.create({
            data: { title, valueInCents, date, ...owner, installments: { create: { title, valueInCents, date } } },
          }),
        ),
      );

      return;
    }

    await prisma.expense.create({
      data: {
        title: expenseData.title,
        valueInCents: expenseData.valueInCents,
        date: new Date(expenseData.date),
        userId: user.id,
        categoryId: expenseData.categoryId || null,
      },
    });
  },
  updateExpense: async (userId: number, expenseUuid: string, updateData: UpdateExpenseData) => {
    try {
      const expense = await prisma.expense.findFirst({
        where: { uuid: expenseUuid, userId },
      });

      if (!expense) {
        throw createError("Expense not found", 404);
      }

      if (updateData.categoryId) {
        const categoryExists = await prisma.category.findUnique({
          where: { id: updateData.categoryId },
        });

        if (!categoryExists) {
          throw createError("Category not exists", 404);
        }
      }

      const date = updateData.date ? new Date(updateData.date) : undefined;
      const updatedExpense = await prisma.expense.update({
        where: { uuid: expenseUuid },
        data: {
          ...updateData,
          date,
          // A cópia da parcela acompanha o gasto.
          installments: {
            updateMany: { where: {}, data: { title: updateData.title, valueInCents: updateData.valueInCents, date } },
          },
        },
      });

      return updatedExpense;
    } catch (error) {
      const customError = error as typeError;
      if (customError.statusCode) {
        throw customError;
      }
      throw createError("Internal error while updating expense", 500);
    }
  },
  deleteExpense: async (userId: number, expenseUuid: string) => {
    try {
      const expense = await prisma.expense.findFirst({
        where: { uuid: expenseUuid, userId },
      });

      if (!expense) {
        throw createError("Expense not found", 404);
      }

      await prisma.installment.deleteMany({
        where: { expenseId: expense.id },
      });

      await prisma.expense.delete({
        where: { uuid: expenseUuid },
      });

      const totalIncome = await prisma.entries.aggregate({
        where: { userId: expense.userId },
        _sum: { valueInCents: true },
      });

      const totalExpenses = await prisma.expense.aggregate({
        where: { userId: expense.userId },
        _sum: { valueInCents: true },
      });

      const balanceInCents = (totalIncome._sum.valueInCents || 0) - (totalExpenses._sum.valueInCents || 0);

      return {
        message: "Expense deleted successfully",
        balanceInCents,
      };
    } catch (error) {
      const customError = error as typeError;
      if (customError.statusCode) {
        throw customError;
      }
      throw createError("Internal error while deleting expense", 500);
    }
  },
};

export default transactionService;
