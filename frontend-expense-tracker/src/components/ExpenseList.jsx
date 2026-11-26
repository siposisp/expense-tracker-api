import { useState, useEffect } from 'react';
import { Receipt } from 'lucide-react';
import { getExpenses } from '../api/expenses';
import { formatCurrency, formatDate } from '../utils/format';

export default function ExpenseList() {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState(false);

    useEffect(() => {
        getExpenses()
            .then((data) => setExpenses(data))
            .catch(() => setLoadError(true))
            .finally(() => setLoading(false));
    }, []);

    if (loadError) {
    return <p role="alert">No se pudieron cargar tus gastos.</p>;
    }

    return (
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm">
            <h1 className="text-2xl font-bold">Mis gastos</h1>

            {loading ? (
                <p className="mt-6 text-gray-500">Cargando gastos...</p>
            ) : expenses.length === 0 ? (
                <p className="mt-6 text-gray-500">Todavía no tienes gastos registrados.</p>
            ) : (
                <ul className="mt-4 divide-y divide-gray-100">
                    {expenses.map((expense) => (
                        <li key={expense.id} className="flex items-center gap-4 py-4">
                            <div className="w-12 h-12 shrink-0 rounded-2xl bg-violet-50 text-violet-500 flex items-center justify-center">
                                <Receipt size={22} />
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="font-semibold truncate">
                                    {expense.description || 'Sin descripción'}
                                </p>
                                <p className="text-sm text-gray-500">{expense.category.name}</p>
                            </div>

                            <div className="text-right">
                                <p className="font-semibold">{formatCurrency(expense.amount)}</p>
                                <p className="text-sm text-gray-500">{formatDate(expense.date)}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}