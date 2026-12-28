import { Router } from "express";
import transactionController from "../controllers/transactionController";
import { validate } from "../middlewares/validate.middleware";
import authMiddleware, { requireOwner } from "../middlewares/auth.middlewares";
import { createEntrySchema, createExpenseSchema, updateExpenseSchema } from "../schemas/transactionShema";

const router = Router();

router.use(authMiddleware);
router.param("userId", requireOwner);

/**
 * @swagger
 * /transactions/{userId}/entries:
 *   post:
 *     summary: Criar uma nova entrada
 *     tags:
 *       - Transações
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: userId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               valueInCents:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 1000000000
 *                 description: Valor em centavos. R$ 12,50 é 1250
 *                 example: 1250
 *               date:
 *                 type: string
 *                 format: date
 *             required:
 *               - valueInCents
 *               - date
 *     responses:
 *       400:
 *        description: Dados inválidos
 *       500:
 *       description: Erro interno do servidor
 *       201:
 *         description: Entrada criada com sucesso
 */
router.post("/:userId/entries", validate(createEntrySchema), transactionController.createEntry);

/**
 * @swagger
 * /transactions/entries/{entryId}:
 *   delete:
 *     summary: Deletar uma entrada
 *     tags:
 *       - Transações
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: entryId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Entrada deletada com sucesso
 *       404:
 *         description: Entrada não encontrada
 *       500:
 *         description: Erro interno do servidor
 */
router.delete("/entries/:entryId", transactionController.deleteEntry);

/**
 * @swagger
 * /transactions/{userId}/expenses:
 *   post:
 *     summary: Criar uma nova despesa
 *     tags:
 *       - Transações
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: userId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               valueInCents:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 1000000000
 *                 description: Valor em centavos. R$ 12,50 é 1250
 *                 example: 1250
 *               date:
 *                 type: string
 *                 format: date
 *               categoryId:
 *                 type: integer
 *               installments:
 *                 type: integer
 *                 maximum: 60
 *               isRecurring:
 *                 type: boolean
 *               endDate:
 *                 type: string
 *                 format: date
 *                 description: Até 5 anos depois de date
 *             required:
 *               - title
 *               - valueInCents
 *               - date
 *     responses:
 *       400:
 *        description: Dados inválidos
 *       500:
 *       description: Erro interno do servidor
 *       201:
 *         description: Despesa criada com sucesso
 */
router.post("/:userId/expenses", validate(createExpenseSchema), transactionController.createExpense);

/**
 * @swagger
 * /transactions/expenses/{expenseId}:
 *   put:
 *     summary: Atualizar uma despesa
 *     tags:
 *       - Transações
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: expenseId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               valueInCents:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 1000000000
 *                 description: Valor em centavos. R$ 12,50 é 1250
 *                 example: 1250
 *               date:
 *                 type: string
 *                 format: date
 *               categoryId:
 *                 type: integer
 *     responses:
 *       400:
 *        description: Dados inválidos
 *       500:
 *       description: Erro interno do servidor
 *       200:
 *         description: Despesa atualizada com sucesso
 */
router.put("/expenses/:expenseId", validate(updateExpenseSchema), transactionController.updateExpense);

/**
 * @swagger
 * /transactions/expenses/{expenseId}:
 *   delete:
 *     summary: Deletar uma despesa
 *     tags:
 *       - Transações
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: expenseId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       400:
 *        description: Dados inválidos
 *       500:
 *       description: Erro interno do servidor
 *       200:
 *         description: Despesa deletada com sucesso
 */
router.delete("/expenses/:expenseId", transactionController.deleteExpense);

export default router;
