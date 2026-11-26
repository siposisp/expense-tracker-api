import type { Prisma } from "../generated/prisma/client.js";
import { expenseRepository } from "../repositories/expense.repository.js";
import { categoryService } from "./category.service.js";

type ExpenseData = {
    amount: Prisma.Decimal;
    description: string;
    date: Date;
    userId: number;
    categoryId: number;
};

const expenseCalendar = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "numeric",
    day: "numeric",
});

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
    async createExpense(data: ExpenseData) {
        const category = await categoryService.getById(data.categoryId);

        if (!category.isActive) {
            throw new Error("La categoría seleccionada no está disponible.");
        }

        return expenseRepository.create(data);
    },


    // Updates an expense only if it exists and is currently active.
    update(id: number, userId: number, data: Omit<ExpenseData, "userId">) {
        return expenseRepository.update(id, userId, data);
    },


    // Finds an active expense by its unique ID.
    getById(id: number, userId: number) {
        return expenseRepository.findById(id, userId);
    },


    // Retrieves all active expenses that belong to a specific user.
    async getAll(userId: number) {
        return expenseRepository.findAllByUserId(userId);
    },


    // Calculates the dashboard summary: month total, today's total and daily average.
    async getSummary(userId: number, selectedMonth?: string) {
        const parts = expenseCalendar.formatToParts(new Date());

        const year = Number(parts.find((part) => part.type === "year")!.value);
        const month = Number(parts.find((part) => part.type === "month")!.value) - 1;
        const day = Number(parts.find((part) => part.type === "day")!.value);

        const monthStart = new Date(Date.UTC(year, month, 1));
        const todayStart = new Date(Date.UTC(year, month, day));
        const tomorrowStart = new Date(Date.UTC(year, month, day + 1));

        const [monthSum, todaySum] = await Promise.all([
            expenseRepository.sumAmountBetween(userId, monthStart, tomorrowStart),
            expenseRepository.sumAmountBetween(userId, todayStart, tomorrowStart),
        ]);

        const currentMonthTotal = Number(monthSum ?? 0);
        const todayTotal = Number(todaySum ?? 0);
        const dailyAverage = currentMonthTotal / day;
        let monthTotal = currentMonthTotal;

        if (selectedMonth) {
            const selectedYear = Number(selectedMonth.slice(0, 4));
            const selectedMonthNumber = Number(selectedMonth.slice(5));
            const selectedStart = new Date(
                Date.UTC(selectedYear, selectedMonthNumber - 1, 1),
            );

            if (selectedStart < monthStart) {
                const selectedEnd = new Date(
                    Date.UTC(selectedYear, selectedMonthNumber, 1),
                );

                const selectedSum = await expenseRepository.sumAmountBetween(
                    userId,
                    selectedStart,
                    selectedEnd,
                );

                monthTotal = Number(selectedSum ?? 0);
            }

            if (selectedStart > monthStart) {
                monthTotal = 0;
            }
        }

        return { monthTotal, todayTotal, dailyAverage };
    },

    // Performs a soft delete only if the expense exists and is active.
    async delete(id: number, userId: number) {
        const result = await expenseRepository.delete(id, userId);

        return result.count > 0;
    },

};