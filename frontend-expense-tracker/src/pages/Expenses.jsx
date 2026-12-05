import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ExpenseHeaderActions } from "../components/DashboardHeader";
import ExpenseList from "../components/ExpenseList";
import ExpenseMonthPicker from "../components/ExpenseMonthPicker";

const monthInSantiago = new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
});

export default function Expenses() {
    const { expenseVersion } = useOutletContext();
    const dateParts = monthInSantiago.formatToParts(new Date());
    const year = dateParts.find((part) => part.type === "year").value;
    const month = dateParts.find((part) => part.type === "month").value;
    const currentMonth = `${year}-${month}`;
    const [selectedMonth, setSelectedMonth] = useState(currentMonth);

    return (
        <div className="space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-4xl font-bold">Gastos</h1>
                <ExpenseHeaderActions monthControl={(
                    <ExpenseMonthPicker
                        value={selectedMonth}
                        max={currentMonth}
                        onChange={setSelectedMonth}
                    />
                )} />
            </header>

            <ExpenseList expenseVersion={expenseVersion} month={selectedMonth} />
        </div>
    );
}
