import { useEffect, useState } from "react";
import StatCard from "./StatCard";
import { getExpenseSummary } from "../api/expenses";
import { formatCurrency } from "../utils/format";
import { useOutletContext } from "react-router-dom";

function showAmount(value) {
    if (value === undefined) {
        return "—";
    }

    return formatCurrency(value);
}

export default function SummaryCards() {
    const [month, setMonth] = useState("");
    const [summary, setSummary] = useState(null);
    const [error, setError] = useState("");
    const { expenseVersion } = useOutletContext();

    useEffect(() => {
        let active = true;

        getExpenseSummary(month)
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
    }, [month, expenseVersion]);

    function changeMonth(value) {
        if (value === month) {
            return;
        }

        setSummary(null);
        setError("");
        setMonth(value);
    }

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-end gap-3">
                <label className="grid gap-1">
                    Mes del total
                    <input
                        type="month"
                        value={month}
                        onChange={(event) => changeMonth(event.target.value)}
                        className="rounded-xl border bg-white px-3 py-2"
                    />
                </label>

                <button
                    type="button"
                    onClick={() => changeMonth("")}
                    className="rounded-xl bg-white px-3 py-2 shadow-sm"
                >
                    Mes actual
                </button>
            </div>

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
                    title="Promedio diario del mes actual"
                    value={showAmount(summary?.dailyAverage)}
                />
            </div>
        </section>
    );
}