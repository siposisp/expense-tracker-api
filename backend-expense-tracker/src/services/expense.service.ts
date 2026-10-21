import type { Prisma } from "../generated/prisma/client.js";
import { expenseRepository } from "../repositories/expense.repository.js";

type ExpenseData = {
    amount: Prisma.Decimal;
    description: string;
    date: Date;
    userId: number;
    categoryId: number;
};

/**
 * Expense Service
 *
 * Contains the business logic related to expenses.
 * It coordinates expense creation, retrieval, update, and deletion
 * through the expense repository.
 *
 * The service also ensures that inactive or non-existing expenses
 * cannot be retrieved, updated, or deleted.
 *
 * Database access is delegated to expenseRepository.
 */
export const expenseService = {

    // Creates a new expense using the provided expense data.
    createExpense(data: ExpenseData) {
        return expenseRepository.create(data);
    },


    // Updates an expense only if it exists and is currently active.
    async update(id: number, data: ExpenseData) {
        const existingExpense = await expenseRepository.findById(id);

        if (!existingExpense || !existingExpense.isActive) {
            throw new Error("Expense does not exist");
        }

        return expenseRepository.update(id, data);
    },


    // Finds an active expense by its unique ID.
    async getById(id: number) {
        const expense = await expenseRepository.findById(id);

        if (!expense || !expense.isActive) {
            throw new Error("Expense not found");
        }

        return expense;
    },


    // Retrieves all active expenses that belong to a specific user.
    async getAll(userId: number) {
        return expenseRepository.findAllByUserId(userId);
    },


    // Calculates the dashboard summary: month total, today's total and daily average.
    async getSummary(userId: number) {
        const now = new Date();
        const year = now.getUTCFullYear();
        const month = now.getUTCMonth();
        const day = now.getUTCDate();

        const monthStart = new Date(Date.UTC(year, month, 1));
        const NextMonthStart = new Date(Date.UTC(year, month + 1, 1));
        const todayStart = new Date(Date.UTC(year, month, day));
        const tomorrowStart = new Date(Date.UTC(year, month, day + 1));

        const monthSum = await expenseRepository.sumAmountBetween(userId, monthStart, NextMonthStart);
        const monthTotal = Number(monthSum ?? 0);

        const dailySum = await expenseRepository.sumAmountBetween(userId, todayStart, tomorrowStart);
        const todayTotal = Number(dailySum ?? 0);

        const dailyAverage = monthTotal / day;

        return {monthTotal, todayTotal, dailyAverage,};
    },


    // Performs a soft delete only if the expense exists and is active.
    async delete(id: number) {
        const existingExpense = await expenseRepository.findById(id);

        if (!existingExpense || !existingExpense.isActive) {
            throw new Error("Expense does not exist");
        }

        return expenseRepository.delete(id);
    },
};