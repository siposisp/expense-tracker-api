import { z } from "zod";

export const createExpenseSchema = z.object({
    amount: z.coerce.number().positive("Amount must be greater than 0"),
    description: z.string().min(1, "Description is required"),
    date: z.coerce.date(),
    categoryId: z.number().int().positive(),
});

export const updateExpenseSchema = createExpenseSchema;

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;

const categoryIdParam = z.string()
    .regex(/^[1-9][0-9]*$/)
    .transform(Number)
    .pipe(z.number().int().max(2_147_483_647));

export const listExpensesQuerySchema = z.object({
    month: z.string().regex(/^[1-9][0-9]{3}-(0[1-9]|1[0-2])$/).optional(),
    categoryId: z.union([categoryIdParam, z.array(categoryIdParam).min(1)])
        .transform((value) => Array.isArray(value) ? [...new Set(value)] : [value])
        .optional(),
    sortBy: z.enum(["date", "amount"]).default("date"),
    direction: z.enum(["asc", "desc"]).default("desc"),
});

export type ListExpensesQuery = z.infer<typeof listExpensesQuerySchema>;
