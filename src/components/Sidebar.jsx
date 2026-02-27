import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  KanbanSquare,
  CalendarDays,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";

const NAV_ITEMS = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Overview" },
  { to: "/dashboard/projects", icon: FolderKanban, label: "Projects" },
  { to: "/dashboard/board", icon: KanbanSquare, label: "Board" },
  { to: "/dashboard/calendar", icon: CalendarDays, label: "Calendar" },
  { to: "/dashboard/profile", icon: User, label: "Profile" },
];

export function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const sidebarClass = `
    z-40 shrink-0
    bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white
    flex flex-col shadow-2xl
    transition-all duration-300 ease-in-out
    ${collapsed ? "w-16" : "w-64"}
    fixed md:relative inset-y-0 left-0 h-full
    ${mobileOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0
  `;

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside className={sidebarClass}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-5 border-b border-slate-700/50">
          {!collapsed && (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-linear-to-br from-indigo-400 to-indigo-600 flex items-center justify-center font-bold text-sm shadow-lg shadow-indigo-500/40">
                T
              </div>
              <span className="font-bold text-lg tracking-tight">TaskFlow</span>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 mx-auto rounded-lg bg-linear-to-br from-indigo-400 to-indigo-600 flex items-center justify-center font-bold text-sm shadow-lg shadow-indigo-500/40">
              T
            </div>
          )}
          {/* Mobile close */}
          <button
            onClick={onMobileClose}
            className="md:hidden text-slate-400 hover:text-white transition-colors hover:bg-slate-800 p-1.5 rounded-lg"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/dashboard"}
              onClick={onMobileClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-sm
                transition-all duration-150 group
                ${isActive
                  ? "bg-indigo-500/30 text-indigo-200 shadow-lg shadow-indigo-500/10"
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                }
                ${collapsed ? "justify-center" : ""}`
              }
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User + Collapse */}
        <div className="border-t border-slate-700/50 p-3 space-y-2">
          {!collapsed && (
            <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-800/30 transition-colors">
              <img
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.username || "User")}&background=6366f1&color=fff&bold=true`}
                alt="avatar"
                className="w-8 h-8 rounded-full shrink-0 shadow-md"
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {user?.username || "User"}
                </p>
                <p className="text-xs text-slate-400 truncate">Dashboard</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 ${collapsed ? "justify-center" : ""}`}
          >
            <LogOut size={16} />
            {!collapsed && <span>Log Out</span>}
          </button>
          {/* Desktop collapse toggle */}
          <button
            onClick={onToggle}
            className="hidden md:flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800/50 hover:text-slate-300 transition-all duration-200 justify-center"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {!collapsed && <span className="text-xs">Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
