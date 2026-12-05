import { prisma } from "../lib/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";
import type { ListExpensesQuery } from "../schemas/expense.schema.js";

/**
 * Expense Repository
 *
 * Handles all database operations related to expenses using Prisma.
 * It provides methods to create, retrieve, update, and deactivate expenses.
 *
 * Expenses are filtered by user when listing data, and deletion is handled
 * as a soft delete by setting isActive to false instead of removing
 * the record permanently.
 */
export const expenseRepository = {

    // Creates a new expense in the database.
    async create(data: {
        amount: Prisma.Decimal;
        description: string;
        date: Date;
        userId: number;
        categoryId: number;
    }) {
        return prisma.expense.create({
            data,
        });
    },


    // Updates the fields of an existing expense.
    async update(id: number, userId: number, data: {
        amount: Prisma.Decimal;
        description: string;
        date: Date;
        categoryId: number;
    }) {
        const [expense] = await prisma.expense.updateManyAndReturn({
            where: {
                id,
                userId,
                isActive: true,
            },
            data,
        });

        return expense;
    },

    // Retrieves all active expenses that belong to a specific user.
    findAllByUserId(userId: number, from: Date, to: Date, query: ListExpensesQuery) {
        const where: Prisma.ExpenseWhereInput = {
            userId,
            isActive: true,
            date: { gte: from, lt: to },
        };

        if (query.categoryId !== undefined) {
            where.categoryId = { in: query.categoryId };
        }

        return prisma.expense.findMany({
            where,
            include: { category: true },
            orderBy: [{ [query.sortBy]: query.direction }, { id: "desc" }],
        });
    },

    // Finds an expense by its unique ID.
     findById(id: number, userId: number) {
        return prisma.expense.findUnique({
            where: {
                id,
                userId,
                isActive: true,
            },
        });
    },


    // Sums the amounts of a user's active expenses between two dates.
    // "from" is included, "to" is excluded.
    async sumAmountBetween(userId: number, from: Date, to: Date){
        const result = await prisma.expense.aggregate({
            _sum: {amount: true},
            where: {
                userId,
                isActive: true,
                date: { gte: from, lt: to },
            }
        });

        return result._sum.amount;
    },

    async countDaysWithExpenses(userId: number, from: Date, to: Date) {
        const expenses = await prisma.expense.findMany({
            where: {
                userId,
                isActive: true,
                date: {
                    gte: from,
                    lt: to,
                },
            },
            select: {
                date: true,
            },
        });

        const daysWithExpenses = new Set(
            expenses.map((expense) => expense.date.toISOString().slice(0, 10)),
        );

        return daysWithExpenses.size;
    },


    // Performs a soft delete by marking the expense as inactive.
    delete(id: number, userId: number) {
        return prisma.expense.updateMany({
            where: {
                id,
                userId,
                isActive: true,
            },
            data: {
                isActive: false,
            },
        });
    },
};
