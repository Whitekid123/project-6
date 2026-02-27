import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { DEFAULT_USER } from "../data/initialData";
import { Save, Sun, Moon, User, Mail, AlignLeft, Palette } from "lucide-react";

export function ProfilePage() {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [profile, setProfile] = useLocalStorage(
    "dashboard_profile",
    DEFAULT_USER,
  );
  const [form, setForm] = useState({
    name: profile.name || "",
    email: profile.email || "",
    bio: profile.bio || "",
  });
  const [saved, setSaved] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setProfile((p) => ({ ...p, ...form }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name || "User")}&background=6366f1&color=fff&size=128&bold=true`;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">
          Profile
        </h2>
        <p className="text-base text-slate-500 dark:text-slate-400">
          Manage your account settings
        </p>
      </div>

      {/* Avatar card */}
      <div className="bg-linear-to-br from-indigo-50 to-blue-50 dark:from-slate-800 dark:to-slate-900 rounded-2xl border border-indigo-100 dark:border-slate-700 shadow-sm p-8 card-hover">
        <div className="flex items-start gap-6">
          <div className="shrink-0">
            <img
              src={avatarUrl}
              alt="avatar"
              className="w-20 h-20 rounded-2xl shadow-lg ring-4 ring-white dark:ring-slate-700"
            />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-0.5">
              {form.name || "Your Name"}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-3">
              {form.email || "your@email.com"}
            </p>
            <span className="inline-block text-xs bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 px-3 py-1.5 rounded-full font-semibold border border-indigo-200 dark:border-indigo-800">
              Logged in as: {user?.username}
            </span>
          </div>
        </div>
      </div>

      {/* Profile form */}
      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-8 space-y-6 card-hover"
      >
        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-lg mb-6">
          <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
            <User size={18} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          Personal Info
        </h3>

        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-2.5">
            Display Name
          </label>
          <div className="relative">
            <User
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={form.name}
              onChange={handleChange("name")}
              placeholder="Your full name"
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white text-sm font-medium outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-2.5">
            Email Address
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="email"
              value={form.email}
              onChange={handleChange("email")}
              placeholder="you@example.com"
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white text-sm font-medium outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-2.5">
            Bio
          </label>
          <div className="relative">
            <AlignLeft
              size={16}
              className="absolute left-3.5 top-3.5 text-slate-400"
            />
            <textarea
              value={form.bio}
              onChange={handleChange("bio")}
              placeholder="Tell us a bit about yourself..."
              rows={3}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white text-sm font-medium outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 shadow-lg ${
            saved
              ? "bg-emerald-500 text-white shadow-emerald-500/30"
              : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/30 hover:shadow-lg"
          }`}
        >
          <Save size={16} />
          {saved ? "✓ Saved!" : "Save Changes"}
        </button>
      </form>

      {/* Appearance */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-8 card-hover">
        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-lg mb-6">
          <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <Palette size={18} className="text-amber-600 dark:text-amber-400" />
          </div>
          Appearance
        </h3>
        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 border border-slate-100 dark:border-slate-700">
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-white">
              {isDark ? "🌙 Dark Mode" : "☀️ Light Mode"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Choose your preferred theme
            </p>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative w-16 h-8 rounded-full transition-all duration-300 shrink-0 ${
              isDark ? "bg-indigo-600" : "bg-slate-300"
            }`}
          >
            <div
              className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-lg transition-all duration-300 flex items-center justify-center ${
                isDark ? "right-1" : "left-1"
              }`}
            >
              {isDark ? (
                <Moon size={14} className="text-indigo-600" />
              ) : (
                <Sun size={14} className="text-amber-500" />
              )}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
