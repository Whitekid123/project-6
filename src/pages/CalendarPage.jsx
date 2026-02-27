import { useState, useMemo } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { DEFAULT_PROJECTS } from "../data/initialData";
import { ChevronLeft, ChevronRight, Calendar as CalIcon } from "lucide-react";

export function CalendarPage() {
    const [projects] = useLocalStorage("dashboard_projects", DEFAULT_PROJECTS);
    const [currentDate, setCurrentDate] = useState(new Date(2026, 1, 10)); // Default to Feb 2026 for mock data

    const tasks = useMemo(() => {
        return projects.flatMap((p) =>
            (p.tasks || []).map((t) => ({ ...t, projectColor: p.color }))
        );
    }, [projects]);

    const daysInMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        0
    ).getDate();

    const firstDayOfMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
    ).getDay();

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const today = () => {
        setCurrentDate(new Date());
    };

    const getDayTasks = (day) => {
        const targetDateStr = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth(),
            day
        ).toISOString().split("T")[0];

        return tasks.filter((t) => {
            // we're cheating a little and mapping 'createdAt' or 'dueDate' if exists to date strings
            const taskDate = (t.dueDate || t.createdAt || "").split("T")[0];
            return taskDate === targetDateStr;
        });
    };

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    return (
        <div className="space-y-6 h-full flex flex-col">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">
                        Calendar
                    </h2>
                    <p className="text-base text-slate-500 dark:text-slate-400">
                        Track your deadlines
                    </p>
                </div>

                <div className="flex items-center gap-3 bg-white dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <button
                        onClick={prevMonth}
                        className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <div className="flex items-center gap-2 px-4 font-bold text-slate-700 dark:text-slate-200 min-w-[140px] justify-center">
                        <CalIcon size={18} className="text-indigo-500" />
                        {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                    </div>
                    <button
                        onClick={nextMonth}
                        className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                        <ChevronRight size={20} />
                    </button>
                    <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />
                    <button
                        onClick={today}
                        className="px-4 py-2 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-xl transition-colors"
                    >
                        Today
                    </button>
                </div>
            </div>

            {/* Grid */}
            <div className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-sm overflow-hidden flex flex-col">
                {/* Days of week */}
                <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
                        <div key={d} className="py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-widest">
                            {d}
                        </div>
                    ))}
                </div>

                {/* Calendar body */}
                <div className="flex-1 grid grid-cols-7 auto-rows-fr bg-slate-200 gap-px dark:bg-slate-700 border-slate-200 dark:border-slate-700 group">
                    {/* Empty slots */}
                    {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                        <div key={`empty-${i}`} className="bg-white dark:bg-slate-800 p-2 opacity-50 pointer-events-none" />
                    ))}

                    {/* Days */}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                        const day = i + 1;
                        const isToday =
                            new Date().getDate() === day &&
                            new Date().getMonth() === currentDate.getMonth() &&
                            new Date().getFullYear() === currentDate.getFullYear();

                        const dayTasks = getDayTasks(day);

                        return (
                            <div key={day} className="bg-white dark:bg-slate-800 p-2 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/80 min-h-[120px] flex flex-col">
                                <div className={`text-sm font-bold mb-2 flex items-center justify-center w-7 h-7 rounded-full ${isToday ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30" : "text-slate-600 dark:text-slate-400"}`}>
                                    {day}
                                </div>
                                <div className="flex-1 space-y-1 overflow-y-auto pr-1">
                                    {dayTasks.map(t => (
                                        <div
                                            key={t.id}
                                            className="text-xs px-2 py-1.5 rounded-md font-semibold text-white truncate shadow-sm transition-transform hover:scale-[1.02] cursor-pointer"
                                            style={{ background: t.projectColor || '#6366f1' }}
                                            title={t.title}
                                        >
                                            {t.title}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
