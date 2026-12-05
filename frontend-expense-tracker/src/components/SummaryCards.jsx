import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import StatCard from "./StatCard";
import { getExpenseSummary } from "../api/expenses";
import { formatCurrency } from "../utils/format";

function showAmount(value) {
    if (value === undefined) {
        return "—";
    }

    return formatCurrency(value);
}

export default function SummaryCards() {
    const [summary, setSummary] = useState(null);
    const [error, setError] = useState("");
    const { expenseVersion } = useOutletContext();

    useEffect(() => {
        let active = true;

        getExpenseSummary()
            .then((data) => {
                if (active) {
                    setSummary(data);
                    setError("");
                }
            })
            .catch(() => {
                if (active) {
                    setError("No se pudo cargar el resumen de gastos.");
                }
            });

        return () => {
            active = false;
        };
    }, [expenseVersion]);

    return (
        <section className="space-y-4">
            {error && <p role="alert">{error}</p>}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
                <StatCard
                    title="Total del mes"
                    value={showAmount(summary?.monthTotal)}
                    className="md:col-span-2"
                />
                <StatCard
                    title="Gastos de hoy"
                    value={showAmount(summary?.todayTotal)}
                />
                <StatCard
                    title="Promedio por día con gastos"
                    value={showAmount(summary?.dailyAverage)}
                />
            </div>
        </section>
    );
}