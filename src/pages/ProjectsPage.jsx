import { useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { DEFAULT_PROJECTS } from "../data/initialData";
import { Plus, Trash2, ExternalLink, Edit3, X, Check, Download } from "lucide-react";

function ProjectModal({ project, onClose, onSave }) {
  const [name, setName] = useState(project?.name || "");
  const [desc, setDesc] = useState(project?.description || "");
  const [color, setColor] = useState(project?.color || "#6366f1");

  const COLORS = [
    "#6366f1",
    "#ec4899",
    "#22c55e",
    "#f59e0b",
    "#14b8a6",
    "#ef4444",
    "#8b5cf6",
    "#0ea5e9",
  ];

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({ name: name.trim(), description: desc.trim(), color });
  };

  return (
    <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
      <div className="modal-content bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md p-6 border border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">
            {project ? "Edit Project" : "New Project"}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-2">
              Name *
            </label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Project name"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-2">
              Description
            </label>
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="What's this project about?"
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-3">
              Color
            </label>
            <div className="flex gap-3 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className="w-8 h-8 rounded-lg transition-all hover:scale-110 flex items-center justify-center shadow-md"
                  style={{ background: c }}
                >
                  {color === c && (
                    <Check size={14} className="text-white font-bold" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-7">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/30"
          >
            {project ? "Save Changes" : "Create Project"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProjectsPage() {
  const [projects, setProjects] = useLocalStorage(
    "dashboard_projects",
    DEFAULT_PROJECTS,
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const createProject = ({ name, description, color }) => {
    const newProj = {
      id: `proj-${Date.now()}`,
      name,
      description,
      color,
      createdAt: new Date().toISOString(),
      tasks: [],
    };
    setProjects((prev) => [newProj, ...prev]);
    setModalOpen(false);
  };

  const updateProject = ({ name, description, color }) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === editTarget.id ? { ...p, name, description, color } : p,
      ),
    );
    setEditTarget(null);
  };

  const deleteProject = (id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setDeleteConfirm(null);
  };

  const exportAllCSV = () => {
    let allTasks = [];
    projects.forEach((p) => {
      const pTasks = p.tasks || [];
      allTasks = [...allTasks, ...pTasks.map((t) => ({ ...t, projectName: p.name }))];
    });

    const rows = [
      ["Project", "Task ID", "Title", "Status", "Assignee", "Created At"],
      ...allTasks.map((t) => [
        `"${t.projectName.replace(/"/g, '""')}"`,
        t.id,
        `"${t.title.replace(/"/g, '""')}"`,
        t.status,
        `"${TEAM_MEMBERS.find((m) => m.id === t.assignee)?.name || ""}"`,
        t.createdAt,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `all-projects-tasks-export.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">
          Projects
        </h2>
        <p className="text-base text-slate-500 dark:text-slate-400">
          {projects.length} project{projects.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="flex justify-end gap-3">
        {projects.length > 0 && (
          <button
            onClick={exportAllCSV}
            className="flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all shadow-sm"
          >
            <Download size={18} /> Export All CSV
          </button>
        )}
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-linear-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-500/40 hover:shadow-xl"
        >
          <Plus size={18} /> New Project
        </button>
      </div>

      {/* Grid */}
      {projects.length === 0 ? (
        <div className="text-center py-20 px-6 rounded-2xl bg-slate-100/50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700/50">
          <div className="text-6xl mb-4">📂</div>
          <p className="font-bold text-lg text-slate-700 dark:text-slate-300">
            No projects yet
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Create your first project to get started
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => {
            const done = (proj.tasks || []).filter(
              (t) => t.status === "done",
            ).length;
            const total = (proj.tasks || []).length;
            const pct = total ? Math.round((done / total) * 100) : 0;

            return (
              <div
                key={proj.id}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-lg hover:scale-105 transition-all duration-300 group overflow-hidden card-hover"
              >
                {/* Color stripe */}
                <div
                  className="h-2 transition-all"
                  style={{ background: proj.color }}
                />
                <div className="p-6">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg leading-snug flex-1">
                      {proj.name}
                    </h3>
                    <div className="flex gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setEditTarget(proj)}
                        className="p-2 rounded-lg text-slate-400 dark:text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(proj.id)}
                        className="p-2 rounded-lg text-slate-400 dark:text-slate-600 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-5 leading-relaxed">
                    {proj.description || "No description yet."}
                  </p>

                  {/* Progress */}
                  <div className="mb-5">
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2.5">
                      <span>
                        {done}/{total} tasks completed
                      </span>
                      <span className="text-indigo-600 dark:text-indigo-400">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: proj.color }}
                      />
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
                    <span className="text-xs text-slate-500 dark:text-slate-500 font-medium">
                      {new Date(proj.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <a
                      href={`/dashboard/board?project=${proj.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        window.location.href = `/dashboard/board?project=${proj.id}`;
                      }}
                      className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-bold transition-colors"
                    >
                      Board <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="modal-content bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="text-5xl mb-4">🗑️</div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">
              Delete Project?
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              This will permanently delete the project and all its tasks. This
              action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteProject(deleteConfirm)}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition-colors shadow-lg shadow-red-500/30"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <ProjectModal
          onClose={() => setModalOpen(false)}
          onSave={createProject}
        />
      )}
      {editTarget && (
        <ProjectModal
          project={editTarget}
          onClose={() => setEditTarget(null)}
          onSave={updateProject}
        />
      )}
    </div>
  );
}
