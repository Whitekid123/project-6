import { useMemo, useState, useEffect } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { DEFAULT_PROJECTS, TEAM_MEMBERS } from "../data/initialData";
import { SkeletonStatCard } from "../components/Skeleton";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  CheckCircle2,
  Clock,
  ListTodo,
  FolderOpen,
  TrendingUp,
  Users,
  CalendarClock,
} from "lucide-react";

const COLORS = ["#6366f1", "#f59e0b", "#22c55e", "#ec4899"];

function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-lg hover:scale-105 transition-all duration-300 card-hover">
      <div className="flex items-start justify-between mb-4">
        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          {label}
        </span>
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} shadow-lg`}
        >
          <Icon size={20} className="text-white" />
        </div>
      </div>
      <div className="text-4xl font-bold text-slate-800 dark:text-white mb-2">
        {value}
      </div>
      {sub && (
        <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          {sub}
        </div>
      )}
    </div>
  );
}

function CountdownWidget({ deadline, label }) {
  const [timeLeft, setTimeLeft] = useState({});

  useEffect(() => {
    const calc = () => {
      const diff = new Date(deadline) - new Date();
      if (diff <= 0) return setTimeLeft({ expired: true });
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        mins: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        secs: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [deadline]);

  return (
    <div className="bg-linear-to-br from-indigo-500 via-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-2xl shadow-indigo-500/40 border border-indigo-400/20">
      <div className="flex items-center gap-2 mb-5">
        <CalendarClock size={20} className="text-indigo-100" />
        <span className="text-sm font-semibold text-indigo-100">{label}</span>
      </div>
      {timeLeft.expired ? (
        <p className="text-lg font-bold">✓ Deadline passed!</p>
      ) : (
        <div className="grid grid-cols-4 gap-2.5">
          {[
            ["Days", timeLeft.days],
            ["Hrs", timeLeft.hours],
            ["Min", timeLeft.mins],
            ["Sec", timeLeft.secs],
          ].map(([u, v]) => (
            <div
              key={u}
              className="bg-white/20 backdrop-blur-sm rounded-xl p-2.5 text-center border border-white/10"
            >
              <div className="text-2xl font-bold tabular-nums leading-tight mb-1">
                {String(v ?? 0).padStart(2, "0")}
              </div>
              <div className="text-[10px] text-indigo-100 uppercase tracking-wider font-semibold">
                {u}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function OverviewPage() {
  const [projects] = useLocalStorage("dashboard_projects", DEFAULT_PROJECTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const stats = useMemo(() => {
    const allTasks = projects.flatMap((p) => p.tasks || []);
    return {
      total: allTasks.length,
      done: allTasks.filter((t) => t.status === "done").length,
      inprogress: allTasks.filter((t) => t.status === "inprogress").length,
      todo: allTasks.filter((t) => t.status === "todo").length,
      projects: projects.length,
    };
  }, [projects]);

  const activityData = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return days.map((day, i) => ({
      day,
      tasks: Math.floor(Math.random() * 5 + 1 + i * 0.3),
      completed: Math.floor(Math.random() * 3 + 1),
    }));
  }, []);

  const pieData = [
    { name: "To Do", value: stats.todo },
    { name: "In Progress", value: stats.inprogress },
    { name: "Done", value: stats.done },
  ].filter((d) => d.value > 0);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonStatCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">
          Overview
        </h2>
        <p className="text-base text-slate-500 dark:text-slate-400">
          Your project summary at a glance
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Total Tasks"
          value={stats.total}
          icon={ListTodo}
          color="bg-linear-to-br from-indigo-500 to-indigo-600 shadow-lg shadow-indigo-500/30"
          sub={`Across ${stats.projects} projects`}
        />
        <StatCard
          label="Completed"
          value={stats.done}
          icon={CheckCircle2}
          color="bg-linear-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/30"
          sub="Well done!"
        />
        <StatCard
          label="In Progress"
          value={stats.inprogress}
          icon={TrendingUp}
          color="bg-linear-to-br from-amber-500 to-amber-600 shadow-lg shadow-amber-500/30"
          sub="Keep going"
        />
        <StatCard
          label="Team Members"
          value={TEAM_MEMBERS.length}
          icon={Users}
          color="bg-linear-to-br from-pink-500 to-rose-600 shadow-lg shadow-pink-500/30"
          sub="Active contributors"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm card-hover">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={18} className="text-indigo-500" />
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">
              Weekly Activity
            </h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart
              data={activityData}
              margin={{ top: 5, right: 10, bottom: 0, left: -20 }}
            >
              <defs>
                <linearGradient id="gradTasks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradDone" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
                className="dark:stroke-slate-700"
              />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "#1e293b",
                  border: "none",
                  borderRadius: "12px",
                  color: "#e2e8f0",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="tasks"
                name="Tasks"
                stroke="#6366f1"
                strokeWidth={2}
                fill="url(#gradTasks)"
              />
              <Area
                type="monotone"
                dataKey="completed"
                name="Completed"
                stroke="#22c55e"
                strokeWidth={2}
                fill="url(#gradDone)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Pie chart */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm card-hover">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-4">
              Task Status Distribution
            </h3>
            <div className="flex items-center justify-between">
              <ResponsiveContainer width={110} height={110}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={32}
                    outerRadius={48}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 flex-1 ml-4">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                      style={{ background: COLORS[i] }}
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-400 flex-1">
                      {d.name}
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                      {d.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Countdown */}
          <CountdownWidget
            deadline="2026-03-15T23:59:59Z"
            label="Next Sprint Deadline"
          />
        </div>
      </div>

      {/* Recent projects */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm card-hover">
        <div className="flex items-center gap-2 mb-5">
          <FolderOpen size={18} className="text-indigo-500" />
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">
            Recent Projects
          </h3>
        </div>
        <div className="space-y-4">
          {projects.slice(0, 4).map((proj) => {
            const done = (proj.tasks || []).filter(
              (t) => t.status === "done",
            ).length;
            const total = (proj.tasks || []).length;
            const pct = total ? Math.round((done / total) * 100) : 0;
            return (
              <div
                key={proj.id}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <div
                  className="w-3 h-3 rounded-full shrink-0 shadow-md"
                  style={{ background: proj.color }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                    {proj.name}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: proj.color }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                      {pct}%
                    </span>
                  </div>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {done}/{total}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
