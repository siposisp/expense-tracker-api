import { useOutletContext } from "react-router-dom";
import { ExpenseHeaderActions } from "../components/DashboardHeader";
import ExpenseList from "../components/ExpenseList";

export default function Expenses() {
    const { expenseVersion } = useOutletContext();

    return (
        <div className="space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-4xl font-bold">Gastos</h1>
                <ExpenseHeaderActions />
            </header>

            <ExpenseList key={expenseVersion} />
        </div>
    );
}