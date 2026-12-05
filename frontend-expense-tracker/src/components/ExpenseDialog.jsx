import { useEffect, useRef, useState } from "react";
import { createExpense, getExpenseCategories } from "../api/expenses";

const expenseDateFormatter = new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
});

export default function ExpenseDialog({ onClose, onSaved }) {
    const dialogRef = useRef(null);
    const [categories, setCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [categoryError, setCategoryError] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [amountDigits, setAmountDigits] = useState("");
    const [expenseDate, setExpenseDate] = useState("");

    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        let active = true;

        async function loadCategories() {
            try {
                const data = await getExpenseCategories();

                if (active) {
                    setCategories(data);
                }
            } catch {
                if (active) {
                    setCategoryError("No se pudieron cargar las categorías.");
                }
            } finally {
                if (active) {
                    setLoadingCategories(false);
                }
            }
        }

        loadCategories();

        return () => {
            active = false;
        };
    }, []);

    function handleAmountChange(event) {
        const value = event.target.value;

        if (!/^[0-9.]*$/.test(value)) {
            return;
        }

        const digits = value.replace(/\./g, "").replace(/^0+(?=\d)/, "");
        setAmountDigits(digits);
    }

    function handleAmountPaste(event) {
        const pasted = event.clipboardData.getData("text");

        if (!/^(?:[0-9]+|[0-9]{1,3}(?:\.[0-9]{3})+)$/.test(pasted)) {
            event.preventDefault();
        }
    }

    function getTodayDate() {
        const parts = expenseDateFormatter.formatToParts(new Date());
        const year = parts.find((part) => part.type === "year").value;
        const month = parts.find((part) => part.type === "month").value;
        const day = parts.find((part) => part.type === "day").value;

        return [year, month, day].join("-");
    }

    function handleTodayChange(event) {
        if (event.target.checked) {
            setExpenseDate(getTodayDate());
        } else {
            setExpenseDate("");
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const fields = new FormData(event.currentTarget);
        const description = String(fields.get("description")).trim();
        const amount = Number(amountDigits);

        setError("");

        if (!description) {
            setError("Ingresa una descripción.");
            return;
        }

        if (!Number.isSafeInteger(amount) || amount <= 0) {
            setError("Ingresa un monto entero mayor que cero.");
            return;
        }

        setSaving(true);

        try {
            await createExpense({
                description,
                amount,
                date: expenseDate,
                categoryId: Number(fields.get("categoryId")),
            });

            onSaved();
            dialogRef.current?.close();
        } catch (requestError) {
            let message = "No se pudo guardar el gasto. Revisa los datos e intenta de nuevo.";

            if (requestError.response?.status === 401) {
                message = "Tu sesión expiró. Vuelve a iniciar sesión.";
            }

            setError(message);
        } finally {
            setSaving(false);
        }
    }

    function handleCancel(event) {
        if (saving) {
            event.preventDefault();
        }
    }

    const formattedAmount = amountDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    return (
        <dialog
            ref={dialogRef}
            onClose={onClose}
            onCancel={handleCancel}
            aria-labelledby="expense-dialog-title"
            className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-xl backdrop:bg-black/30 backdrop:backdrop-blur-sm"
        >
            <h2 id="expense-dialog-title" className="mb-4 text-center text-xl font-bold">
                Nuevo gasto
            </h2>

            <form onSubmit={handleSubmit}>
                <fieldset disabled={saving} className="grid gap-4 sm:grid-cols-2">
                    <label className="grid gap-1 sm:col-span-2">
                        Descripción
                        <input
                            name="description"
                            placeholder="Ej: Almuerzo"
                            required
                            className="rounded-lg border p-2"
                        />
                    </label>

                    <label className="grid gap-1">
                        Monto
                        <input
                            name="amount"
                            placeholder="Ej: 1.500"
                            type="text"
                            inputMode="numeric"
                            value={formattedAmount}
                            onChange={handleAmountChange}
                            onPaste={handleAmountPaste}
                            required
                            className="rounded-lg border p-2"
                        />
                    </label>

                    <div className="grid gap-1">
                        <label htmlFor="expense-date">Fecha</label>

                        <div className="flex flex-wrap items-center gap-2">
                            <input
                                id="expense-date"
                                name="date"
                                type="date"
                                value={expenseDate}
                                max={getTodayDate()}
                                onChange={(event) => setExpenseDate(event.target.value)}
                                required
                                className="min-w-0 flex-1 rounded-lg border p-2"
                            />

                            <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-sm text-gray-700">
                                <input
                                    type="checkbox"
                                    checked={expenseDate === getTodayDate()}
                                    onChange={handleTodayChange}
                                    className="h-3.5 w-3.5 accent-violet-600"
                                />
                                Hoy
                            </label>
                        </div>
                    </div>

                    <label className="grid gap-1 sm:col-span-2">
                        Categoría
                        <select
                            name="categoryId"
                            defaultValue=""
                            disabled={loadingCategories || categories.length === 0}
                            required
                            className="rounded-lg border p-2"
                        >
                            <option value="" disabled>Selecciona una categoría</option>

                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </label>
                </fieldset>

                {loadingCategories && (
                    <p role="status" className="mt-3">Cargando categorías...</p>
                )}
                {categoryError && (
                    <p role="alert" className="mt-3">{categoryError}</p>
                )}
                {error && (
                    <p role="alert" className="mt-3">{error}</p>
                )}
                {saving && (
                    <p role="status" className="mt-3">Guardando gasto...</p>
                )}

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        disabled={saving}
                        onClick={() => dialogRef.current?.close()}
                        className="rounded-lg border px-4 py-2 disabled:opacity-50"
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        disabled={saving || loadingCategories || categories.length === 0}
                        className="rounded-lg bg-violet-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
                    >
                        Guardar gasto
                    </button>
                </div>
            </form>
        </dialog>
    );
}