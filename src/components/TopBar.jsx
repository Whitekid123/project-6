import { Menu, Sun, Moon, Bell, Search, X, Check } from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import { useAuth } from "../hooks/useAuth";
import { useSearch } from "../hooks/useSearch";
import { useNotifications } from "../hooks/useNotifications";
import { useState, useRef, useEffect } from "react";

export function TopBar({ onMenuClick }) {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const { searchQuery, setSearchQuery } = useSearch();
  const { notifications, unreadCount, markAllAsRead, dismissNotification } = useNotifications();
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const notifRef = useRef(null);

  // Close dropdown if clicked outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header
      className="
        z-30 h-20 shrink-0 w-full
        bg-white/90 dark:bg-slate-900/95 backdrop-blur-md
        border-b border-slate-200/50 dark:border-slate-700/30
        shadow-sm dark:shadow-sm dark:shadow-black/20
        flex items-center justify-between px-4 sm:px-6 lg:px-8
        transition-all duration-300
      "
    >
      {/* Left: hamburger + breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Menu size={20} />
        </button>
        <div className="hidden sm:block min-w-max">
          <h1 className="text-sm font-semibold text-slate-700 dark:text-slate-200 md:text-xl md:font-bold mr-4">
            Task<span className="text-indigo-500">Flow</span>
          </h1>
        </div>
      </div>

      {/* Center: Search Box */}
      <div className="flex-1 max-w-xl px-2 sm:px-4">
        <div className="relative group flex items-center w-full">
          <Search size={18} className="absolute left-3 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks, tags, or projects... (Press / to focus)"
            className="w-full bg-slate-100/50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 border border-transparent focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 text-slate-700 dark:text-slate-200 text-sm rounded-xl pl-10 pr-10 py-2.5 outline-none transition-all shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-3">
        {/* Notification bell menu */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="relative p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-all duration-200 hover:text-slate-700 dark:hover:text-slate-300"
          >
            <Bell size={20} />
            {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />}
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">Notifications</h3>
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 hover:underline">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-sm text-slate-500">You're all caught up!</div>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-700/50">
                    {notifications.map(notif => (
                      <li key={notif.id} className={`p-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors group relative ${!notif.read ? "bg-indigo-50/50 dark:bg-indigo-900/10" : ""}`}>
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${!notif.read ? "font-bold text-slate-800 dark:text-slate-100" : "font-semibold text-slate-600 dark:text-slate-300"}`}>{notif.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{notif.message}</p>
                            <p className="text-[10px] text-slate-400 mt-2 font-medium uppercase tracking-wider">
                              {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                          <button
                            onClick={() => dismissNotification(notif.id)}
                            className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-all duration-200 hover:text-slate-700 dark:hover:text-slate-300"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Avatar */}
        <img
          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.username || "User")}&background=6366f1&color=fff&bold=true`}
          alt="avatar"
          className="w-9 h-9 ml-2 rounded-full border-2 border-indigo-500/50 cursor-pointer hover:border-indigo-400 transition-colors shadow-sm"
        />
      </div>
    </header>
  );
}
