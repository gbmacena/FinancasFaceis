import { z } from "zod";

/** R$ 10 milhões por lançamento: cabe com folga no INTEGER do banco. */
export const MAX_VALUE_IN_CENTS = 1_000_000_000;

const valueInCents = z
  .number()
  .int("Value must be in whole cents")
  .positive("Value must be a positive number")
  .max(MAX_VALUE_IN_CENTS, "Value is too high");

export const createEntrySchema = z.object({
  params: z.object({
    userId: z.string().uuid("Invalid user UUID format"),
  }),
  body: z.object({
    valueInCents,
    date: z.string().refine((date) => !isNaN(Date.parse(date)), "Invalid date format"),
  }),
});

export const createExpenseSchema = z.object({
  params: z.object({
    userId: z.string().uuid("Invalid user UUID format"),
  }),
  body: z.object({
    title: z.string().min(1, "Title is required"),
    valueInCents,
    date: z.string().refine((date) => !isNaN(Date.parse(date)), "Invalid date format"),
    categoryId: z.number().int("Category ID must be an integer"),
    installments: z.number().int("Installments must be an integer").min(1).optional(),
    endDate: z
      .string()
      .refine((date) => !isNaN(Date.parse(date)), "Invalid date format")
      .optional(),
    isRecurring: z.boolean().optional(),
    recurrenceInterval: z.literal("monthly").optional(),
  }),
});

export const updateExpenseSchema = z.object({
  params: z.object({
    expenseId: z.string().uuid("Invalid expense UUID format"),
  }),
  body: z.object({
    title: z.string().optional(),
    valueInCents: valueInCents.optional(),
    date: z.string().refine((date) => !isNaN(Date.parse(date)), "Invalid date format"),
    categoryId: z.number().int("Category ID must be an integer").optional(),
  }),
});
