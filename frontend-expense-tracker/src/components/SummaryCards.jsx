import { useState, useEffect } from 'react';
import StatCard from "./StatCard";
import { getExpenseSummary } from '../api/expenses';
import { formatCurrency } from '../utils/format';

export default function SummaryCards() {
    const [summary, setSummary] = useState(null);

    useEffect(() => {
        getExpenseSummary()
            .then((data) => setSummary(data))
            .catch((error) => console.error("Error cargando resumen:", error));
    }, []);

    // Mientras no llegan los datos mostramos un guion en vez de un número falso
    const show = (value) => (value === undefined ? '—' : formatCurrency(value));

    return (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-4">
            <StatCard
                title="Total gastado"
                value={show(summary?.monthTotal)}
                className="md:col-span-2"
            />
            <StatCard title="Gastos de hoy" value={show(summary?.todayTotal)} />
            <StatCard title="Promedio diario" value={show(summary?.dailyAverage)} />
        </section>
    );
}