import { useEffect, useId, useRef, useState } from "react";
import { ArrowDownUp, ChevronDown, ChevronLeft, ChevronRight, Receipt, Tags } from "lucide-react";
import { getExpenses, getExpenseCategories } from "../api/expenses";
import { formatCurrency, formatDate } from "../utils/format";

const pageSize = 12;
const sortOptions = [
    { value: "date-desc", label: "Fecha: más reciente primero" },
    { value: "date-asc", label: "Fecha: más antigua primero" },
    { value: "amount-desc", label: "Monto: de mayor a menor" },
    { value: "amount-asc", label: "Monto: de menor a mayor" },
];

function FilterControl({ icon: Icon, label, group, children }) {
    const controlRef = useRef(null);

    useEffect(() => {
        function closeOnOutsideClick(event) {
            const control = controlRef.current;
            if (control?.open && !control.contains(event.target)) {
                control.open = false;
            }
        }

        document.addEventListener("pointerdown", closeOnOutsideClick);
        return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
    }, []);

    return (
        <details
            ref={controlRef}
            name={group}
            className="group relative"
            onBlur={(event) => {
                if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
                    event.currentTarget.open = false;
                }
            }}
            onKeyDown={(event) => {
                if (event.key === "Escape" && event.currentTarget.open) {
                    event.currentTarget.open = false;
                    event.currentTarget.querySelector("summary").focus();
                }
            }}
        >
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-sm hover:bg-gray-50 [&::-webkit-details-marker]:hidden">
                <Icon size={20} aria-hidden="true" />
                {label}
                <ChevronDown size={16} aria-hidden="true" className="text-gray-500 group-open:rotate-180" />
            </summary>
            <div className="absolute left-0 z-20 mt-2 max-h-72 w-64 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl bg-white p-3 shadow-lg">
                {children}
            </div>
        </details>
    );
}

function ExpenseGrid({ expenses }) {
    const [page, setPage] = useState(1);
    const totalPages = Math.ceil(expenses.length / pageSize);
    const firstIndex = (page - 1) * pageSize;

    return (
        <>
            <ul className="grid grid-cols-1 gap-4 @min-[340px]:grid-cols-2 @min-[560px]:grid-cols-3 @min-[760px]:grid-cols-4">
                {expenses.slice(firstIndex, firstIndex + pageSize).map((expense) => (
                    <li key={expense.id} className="flex min-h-48 min-w-0 flex-col rounded-2xl bg-white p-4 shadow-sm">
                        <div className="mb-3 flex items-start justify-between gap-2">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-500">
                                <Receipt size={20} aria-hidden="true" />
                            </div>
                            <p className="break-words text-right text-xs text-gray-500">
                                {formatDate(expense.date)}
                            </p>
                        </div>
                        <p className="break-words text-sm text-gray-500">{expense.category.name}</p>
                        <h3 className="mb-3 break-words font-semibold">
                            {expense.description || "Sin descripción"}
                        </h3>
                        <p className="mt-auto break-words text-xl font-semibold tabular-nums text-violet-700">
                            {formatCurrency(expense.amount)}
                        </p>
                    </li>
                ))}
            </ul>

            {totalPages > 1 && (
                <nav aria-label="Páginas de gastos" className="mt-5 flex items-center justify-center gap-3">
                    <button
                        type="button"
                        aria-label="Página anterior"
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                        className="rounded-xl bg-white p-2 shadow-sm hover:bg-gray-50 disabled:opacity-40"
                    >
                        <ChevronLeft size={20} aria-hidden="true" />
                    </button>
                    <p aria-live="polite" className="text-sm text-gray-600">Página {page} de {totalPages}</p>
                    <button
                        type="button"
                        aria-label="Página siguiente"
                        disabled={page === totalPages}
                        onClick={() => setPage(page + 1)}
                        className="rounded-xl bg-white p-2 shadow-sm hover:bg-gray-50 disabled:opacity-40"
                    >
                        <ChevronRight size={20} aria-hidden="true" />
                    </button>
                </nav>
            )}
        </>
    );
}

export default function ExpenseList({ expenseVersion, month }) {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [sort, setSort] = useState("date-desc");
    const [categories, setCategories] = useState([]);
    const [categoryError, setCategoryError] = useState("");
    const filterGroup = useId();

    useEffect(() => {
        const request = new AbortController();

        getExpenseCategories(request.signal)
            .then((data) => {
                if (!request.signal.aborted) {
                    setCategories(data);
                    setCategoryError("");
                }
            })
            .catch(() => {
                if (!request.signal.aborted) {
                    setCategoryError("No se pudieron cargar las categorías.");
                }
            });

        return () => request.abort();
    }, [expenseVersion]);

    useEffect(() => {
        const request = new AbortController();
        const [sortBy, direction] = sort.split("-");
        const params = { month, sortBy, direction };

        if (selectedCategories.length > 0) {
            params.categoryId = selectedCategories;
        }

        setLoading(true);
        setLoadError(false);

        getExpenses(params, request.signal)
            .then((data) => {
                if (!request.signal.aborted) {
                    setExpenses(data);
                }
            })
            .catch(() => {
                if (!request.signal.aborted) {
                    setLoadError(true);
                }
            })
            .finally(() => {
                if (!request.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => request.abort();
    }, [month, selectedCategories, sort, expenseVersion]);

    function toggleCategory(id) {
        setSelectedCategories((current) => current.includes(id)
            ? current.filter((categoryId) => categoryId !== id)
            : [...current, id],
        );
    }

    let content;

    if (loading) {
        content = <p role="status" className="text-gray-500">Cargando gastos...</p>;
    } else if (loadError) {
        content = <p role="alert">No se pudieron cargar tus gastos.</p>;
    } else if (expenses.length === 0) {
        content = <p className="text-gray-500">No hay gastos para los filtros seleccionados.</p>;
    } else {
        content = <ExpenseGrid expenses={expenses} />;
    }

    const categoryLabel = selectedCategories.length === 0
        ? "Todas las categorías"
        : selectedCategories.length === 1
            ? categories.find(({ id }) => id === selectedCategories[0])?.name ?? "1 categoría"
            : `${selectedCategories.length} categorías`;
    const sortLabel = sortOptions.find(({ value }) => value === sort).label;

    return (
        <section className="@container space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-bold">Mis gastos</h2>
                <div className="flex flex-wrap gap-3">
                    <FilterControl icon={Tags} group={filterGroup} label={categoryLabel}>
                        <fieldset className="space-y-1">
                            <legend className="px-2 pb-1 text-sm font-semibold">Categorías</legend>
                            <button
                                type="button"
                                aria-pressed={selectedCategories.length === 0}
                                onClick={() => setSelectedCategories([])}
                                className="w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-gray-50 aria-pressed:bg-violet-50 aria-pressed:text-violet-800"
                            >
                                Todas las categorías
                            </button>
                            {categories.map((category) => (
                                <label key={category.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-violet-50">
                                    <input
                                        type="checkbox"
                                        checked={selectedCategories.includes(category.id)}
                                        onChange={() => toggleCategory(category.id)}
                                        className="size-4 accent-violet-600"
                                    />
                                    {category.name}
                                </label>
                            ))}
                            {categoryError && <p role="alert" className="px-2 text-sm">{categoryError}</p>}
                        </fieldset>
                    </FilterControl>

                    <FilterControl icon={ArrowDownUp} group={filterGroup} label={sortLabel}>
                        <fieldset className="space-y-1">
                            <legend className="px-2 pb-1 text-sm font-semibold">Ordenar por</legend>
                            {sortOptions.map(({ value, label }) => (
                                <label key={value} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-violet-50">
                                    <input
                                        type="radio"
                                        name={`${filterGroup}-sort`}
                                        value={value}
                                        checked={value === sort}
                                        onChange={() => setSort(value)}
                                        className="size-4 accent-violet-600"
                                    />
                                    {label}
                                </label>
                            ))}
                        </fieldset>
                    </FilterControl>
                </div>
            </div>
            {content}
        </section>
    );
}
