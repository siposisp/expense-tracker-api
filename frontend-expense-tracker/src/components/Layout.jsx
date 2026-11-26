import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";
import ExpenseDialog from "./ExpenseDialog";

function Layout() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
    const [expenseVersion, setExpenseVersion] = useState(0);
    const location = useLocation();

    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname]);

    function openExpenseDialog() {
        setExpenseDialogOpen(true);
    }

    function closeExpenseDialog() {
        setExpenseDialogOpen(false);
    }

    function handleExpenseSaved() {
        setExpenseVersion((version) => version + 1);
    }

    let expenseDialog = null;

    if (expenseDialogOpen) {
        expenseDialog = (
            <ExpenseDialog
                onClose={closeExpenseDialog}
                onSaved={handleExpenseSaved}
            />
        );
    }

    return (
        <div className="flex min-h-screen flex-col bg-gray-100">
            <header className="flex p-4 md:hidden">
                <button
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="rounded-lg p-2 text-gray-700 hover:bg-gray-200"
                    aria-label="Abrir menú"
                    aria-expanded={menuOpen}
                >
                    <Menu size={24} />
                </button>
            </header>

            <div className="flex flex-1 gap-6 p-3 md:p-6">
                <div className="hidden w-70 shrink-0 md:block">
                    <Sidebar />
                </div>

                <main className="min-w-0 flex-1">
                    <Outlet context={{ openExpenseDialog, expenseVersion }} />
                </main>
            </div>

            {expenseDialog}

            {menuOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <button
                        type="button"
                        className="absolute inset-0 h-full w-full bg-black/45"
                        onClick={() => setMenuOpen(false)}
                        aria-label="Cerrar menú"
                    />

                    <div className="relative h-full w-70 max-w-[85vw] overflow-y-auto bg-gray-100 p-3">
                        <Sidebar />
                    </div>
                </div>
            )}
        </div>
    );
}

export default Layout;