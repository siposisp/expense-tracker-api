import { useState, useEffect } from 'react';
import { Calendar, Plus } from 'lucide-react';
import { getUser } from '../api/user';

export default function DashboardHeader() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        getUser()
            .then((data) => setUser(data))
            .catch((error) => console.error("Error cargando usuario:", error));
    }, []);

    const firstName = user ? user.name.split(' ')[0] : '';

    const now = new Date();
    const month = now.toLocaleDateString('es-CL', { month: 'long' });
    const year = now.getFullYear();

    return (
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h1 className="text-4xl font-bold">
                    ¡Hola{firstName && `, ${firstName}`}!
                </h1>
                <p className="text-gray-500 mt-1">Aquí tienes un resumen de tus gastos.</p>
            </div>

            <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-white rounded-2xl px-4 py-3 shadow-sm capitalize">
                    <Calendar size={20} />
                    {month} {year}
                </div>
                <button
                    type="button"
                    className="flex items-center gap-2 bg-violet-500 hover:bg-violet-600 text-white font-semibold rounded-2xl px-5 py-3 shadow-sm transition-colors"
                >
                    <Plus size={20} />
                    Nuevo gasto
                </button>
            </div>
        </header>
    );
}