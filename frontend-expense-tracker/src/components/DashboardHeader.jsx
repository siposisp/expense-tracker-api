import { useEffect, useState } from "react";
import { Calendar, Plus } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { getUser } from "../api/user";

export function ExpenseHeaderActions({ monthControl } = {}) {
    const { openExpenseDialog } = useOutletContext();

    const monthAndYear = new Intl.DateTimeFormat("es-CL", {
        timeZone: "America/Santiago",
        month: "long",
        year: "numeric",
    }).format(new Date());

    return (
        <div className="flex flex-wrap items-center gap-3">
            {monthControl ?? (
                <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 capitalize shadow-sm">
                    <Calendar size={20} aria-hidden="true" />
                    {monthAndYear}
                </div>
            )}

            <button
                type="button"
                onClick={openExpenseDialog}
                aria-haspopup="dialog"
                className="flex items-center gap-2 rounded-2xl bg-violet-500 px-5 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-violet-600"
            >
                <Plus size={20} aria-hidden="true" />
                Nuevo gasto
            </button>
        </div>
    );
}

export default function DashboardHeader() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        getUser()
            .then((data) => setUser(data))
            .catch((error) => console.error("Error cargando usuario:", error));
    }, []);

    const firstName = user?.name?.split(" ")[0];

    return (
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h1 className="text-4xl font-bold">
                    ¡Hola{firstName && (", " + firstName)}!
                </h1>
                <p className="mt-1 text-gray-500">
                    Aquí tienes un resumen de tus gastos.
                </p>
            </div>

            <ExpenseHeaderActions />
        </header>
    );
}
