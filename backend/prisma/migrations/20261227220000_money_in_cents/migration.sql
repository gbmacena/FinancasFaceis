-- Dinheiro passa de decimal (DOUBLE PRECISION) para centavos inteiros.
-- Converte no lugar e renomeia a coluna: nenhuma linha é apagada. Se um valor
-- não couber em INTEGER, a migração inteira falha e nada muda.
ALTER TABLE "Entries" ALTER COLUMN "value" TYPE INTEGER USING ROUND("value"::numeric * 100)::integer;
ALTER TABLE "Entries" RENAME COLUMN "value" TO "valueInCents";

ALTER TABLE "Expense" ALTER COLUMN "value" TYPE INTEGER USING ROUND("value"::numeric * 100)::integer;
ALTER TABLE "Expense" RENAME COLUMN "value" TO "valueInCents";

ALTER TABLE "Installment" ALTER COLUMN "value" TYPE INTEGER USING ROUND("value"::numeric * 100)::integer;
ALTER TABLE "Installment" RENAME COLUMN "value" TO "valueInCents";

ALTER TABLE "RecurringExpense" ALTER COLUMN "value" TYPE INTEGER USING ROUND("value"::numeric * 100)::integer;
ALTER TABLE "RecurringExpense" RENAME COLUMN "value" TO "valueInCents";
