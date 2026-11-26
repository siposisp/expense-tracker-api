import type { Response } from "express";
import type { AuthenticatedRequest } from "../middlewares/auth.middleware.js";
import { expenseService } from "../services/expense.service.js";

/**
 * Expense Controller
 *
 * Handles HTTP requests related to expenses.
 * It receives request data, obtains the authenticated user's information,
 * calls the expense service, and returns the appropriate HTTP response.
 *
 * Business logic and database access are delegated to expenseService
 * and the repository layer.
 */
export const expenseController = {

    // Creates a new expense associated with the authenticated user.
    async create(req: AuthenticatedRequest, res: Response) {
        try {
            const data = {
                ...req.body,
                userId: req.user!.id,
            };

            const expense = await expenseService.createExpense(data);

            return res.status(201).json(expense);

        } catch (error) {
            if (error instanceof Error) {
                return res.status(400).json({ error: error.message });
            }
            return res.status(500).json({ error: "Internal server error" });
        }
    },


    // Updates an existing expense using the provided request data.
    async update(req: AuthenticatedRequest, res: Response) {
        try {
            const id = Number(req.params.id);
            const expense = await expenseService.update(id, req.user!.id, req.body);

            if (!expense) {
                return res.status(404).json({ error: "Expense not found" });
            }

            return res.status(200).json(expense);
        } catch (error) {
            if (error instanceof Error) {
                return res.status(400).json({ error: error.message });
            }

            return res.status(500).json({ error: "Internal server error" });
        }
    },


    // Retrieves all expenses that belong to the authenticated user.
    async getAll(req: AuthenticatedRequest, res: Response) {
        try {
            const userId = req.user!.id;

            const expenses = await expenseService.getAll(userId);

            return res.status(200).json(expenses);

        } catch (error) {
            if (error instanceof Error) {
                return res.status(404).json({ error: error.message });
            }
            return res.status(500).json({ error: "Internal server error" });
        }
    },

    // Retrieves a specific expense by its ID.
    async getById(req: AuthenticatedRequest, res: Response) {
        try {
            const id = Number(req.params.id);
            const expense = await expenseService.getById(id, req.user!.id);

            if (!expense) {
                return res.status(404).json({ error: "Expense not found" });
            }

            return res.status(200).json(expense);
        } catch (error) {
            if (error instanceof Error) {
                return res.status(404).json({ error: error.message });
            }

            return res.status(500).json({ error: "Internal server error" });
        }
    },

    // Returns the summary numbers shown in the dashboard cards.
    async getSummary(req: AuthenticatedRequest, res: Response) {
        const month = req.query.month;

        if (month !== undefined) {
            if (typeof month !== "string" || !/^[1-9][0-9]{3}-(0[1-9]|1[0-2])$/.test(month)) {
                return res.status(400).json({
                    error: "Usa el formato AAAA-MM para el mes.",
                });
            }
        }

        try {
            const summary = await expenseService.getSummary(req.user!.id, month);
            return res.status(200).json(summary);
        } catch {
            return res.status(500).json({
                error: "No se pudo cargar el resumen.",
            });
        }
    },

    // Deletes an expense by its ID.
    async delete(req: AuthenticatedRequest, res: Response) {
        try {
            const id = Number(req.params.id);
            const deleted = await expenseService.delete(id, req.user!.id);

            if (!deleted) {
                return res.status(404).json({ error: "Expense not found" });
            }

            return res.status(204).send();
        } catch (error) {
            if (error instanceof Error) {
                return res.status(404).json({ error: error.message });
            }

            return res.status(500).json({ error: "Internal server error" });
        }
    },


};