import { useId, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

const monthLabel = new Intl.DateTimeFormat("es-CL", { month: "long", timeZone: "UTC" });
const monthNames = Array.from({ length: 12 }, (_, index) =>
    monthLabel.format(new Date(Date.UTC(2000, index, 1))),
);

export default function ExpenseMonthPicker({ value, max, onChange }) {
    const [selectedYear, selectedMonth] = value.split("-").map(Number);
    const [maxYear, maxMonth] = max.split("-").map(Number);
    const [year, setYear] = useState(selectedYear);
    const [open, setOpen] = useState(false);
    const trigger = useRef(null);
    const panelId = useId();
    const visibleMonths = year === maxYear ? monthNames.slice(0, maxMonth) : monthNames;

    function closePicker() {
        setOpen(false);
        trigger.current?.focus();
    }

    return (
        <div className="relative" onKeyDown={(event) => {
            if (open && event.key === "Escape") {
                closePicker();
            }
        }}>
            <button
                ref={trigger}
                type="button"
                aria-expanded={open}
                aria-controls={open ? panelId : undefined}
                onClick={() => {
                    setYear(selectedYear);
                    setOpen(!open);
                }}
                className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-sm hover:bg-gray-50"
            >
                <Calendar size={20} aria-hidden="true" />
                <span className="first-letter:uppercase">{monthNames[selectedMonth - 1]} de {selectedYear}</span>
            </button>

            {open && (
                <div id={panelId} className="absolute left-0 z-10 mt-2 w-64 rounded-2xl bg-white p-3 shadow-lg sm:left-auto sm:right-0">
                    <div className="mb-2 flex items-center justify-between">
                        <button type="button" aria-label="Año anterior" disabled={year <= 1000}
                            onClick={() => setYear(year - 1)} className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-40">
                            <ChevronLeft size={18} aria-hidden="true" />
                        </button>
                        <span aria-live="polite" className="font-semibold">{year}</span>
                        <button type="button" aria-label="Año siguiente" disabled={year >= maxYear}
                            onClick={() => setYear(year + 1)} className="rounded-lg p-2 hover:bg-gray-100 disabled:opacity-40">
                            <ChevronRight size={18} aria-hidden="true" />
                        </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                        {visibleMonths.map((name, index) => (
                            <button
                                key={name}
                                type="button"
                                aria-pressed={year === selectedYear && index + 1 === selectedMonth}
                                onClick={() => {
                                    onChange(`${year}-${String(index + 1).padStart(2, "0")}`);
                                    closePicker();
                                }}
                                className="rounded-lg px-1 py-2 text-xs capitalize hover:bg-gray-100 aria-pressed:bg-violet-100 aria-pressed:text-violet-800"
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
