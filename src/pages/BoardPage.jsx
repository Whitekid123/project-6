import { useState, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
} from "@dnd-kit/core";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useSearch } from "../hooks/useSearch";
import { useNotifications } from "../hooks/useNotifications";
import { DEFAULT_PROJECTS, TEAM_MEMBERS } from "../data/initialData";
import {
  Plus,
  Download,
  X,
  GripVertical,
  ChevronDown,
  Trash2,
  CheckSquare,
  AlignLeft,
  CalendarDays,
  Tag,
} from "lucide-react";

const STATUS_COLUMNS = [
  {
    id: "todo",
    label: "To Do",
    color: "#94a3b8",
    bg: "bg-slate-100 dark:bg-slate-800/60",
  },
  {
    id: "inprogress",
    label: "In Progress",
    color: "#f59e0b",
    bg: "bg-amber-50 dark:bg-amber-900/10",
  },
  {
    id: "done",
    label: "Done",
    color: "#22c55e",
    bg: "bg-emerald-50 dark:bg-emerald-900/10",
  },
];

/* ─── Simple Markdown renderer ──────────────────────────── */
function MarkdownPreview({ text }) {
  if (!text) return null;
  const html = text
    .replace(
      /^## (.+)$/gm,
      '<h2 class="text-base font-bold mt-3 mb-1 text-slate-800 dark:text-white">$1</h2>',
    )
    .replace(
      /^### (.+)$/gm,
      '<h3 class="text-sm font-semibold mt-2 mb-1 text-slate-700 dark:text-slate-200">$1</h3>',
    )
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    .replace(
      /^- (.+)$/gm,
      '<li class="ml-4 list-disc text-sm text-slate-600 dark:text-slate-300">$1</li>',
    )
    .replace(
      /^\d+\. (.+)$/gm,
      '<li class="ml-4 list-decimal text-sm text-slate-600 dark:text-slate-300">$1</li>',
    )
    .replace(/\n/g, "<br/>");
  return (
    <div
      className="prose-sm max-w-none"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/* ─── Task Modal ─────────────────────────────────────────── */
function TaskModal({ task, projectId, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [status, setStatus] = useState(task?.status || "todo");
  const [assignee, setAssignee] = useState(task?.assignee || "");
  const [dueDate, setDueDate] = useState(task?.dueDate || "");
  const [tags, setTags] = useState(task?.tags || []);
  const [subtasks, setSubtasks] = useState(task?.subtasks || []);
  const [preview, setPreview] = useState(false);

  // Temps
  const [newTag, setNewTag] = useState("");
  const [newSubtask, setNewSubtask] = useState("");

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description,
      status,
      assignee,
      dueDate,
      tags,
      subtasks,
    });
  };

  const handleAddTag = (e) => {
    e.preventDefault();
    const t = newTag.trim();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
    }
    setNewTag("");
  };

  const removeTag = (t) => {
    setTags(tags.filter((tag) => tag !== t));
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    setSubtasks([
      ...subtasks,
      { id: `st-${Date.now()}`, title: newSubtask.trim(), completed: false },
    ]);
    setNewSubtask("");
  };

  const toggleSubtask = (id) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
  };

  const deleteSubtask = (id) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
  };

  const totalSubtasks = subtasks.length;
  const completedSubtasks = subtasks.filter((s) => s.completed).length;
  const progressPercent =
    totalSubtasks === 0 ? 0 : Math.round((completedSubtasks / totalSubtasks) * 100);

  return (
    <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
      <div className="modal-content bg-slate-50 dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">
              {task ? "Edit Task" : "New Task"}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {task && onDelete && (
              <button
                onClick={onDelete}
                className="p-2 rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                title="Delete task"
              >
                <Trash2 size={18} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-6 space-y-8 bg-slate-50/50 dark:bg-slate-900/50">
          {/* Top Row: Title */}
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">
              Task Title
            </label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g. Design homepage hero section"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all font-semibold text-lg"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-8">
              {/* Description */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    <AlignLeft size={14} /> Description
                  </label>
                  <button
                    onClick={() => setPreview((p) => !p)}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-bold transition-colors bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1 rounded-full"
                  >
                    {preview ? "Edit Markdown" : "Preview Reader"}
                  </button>
                </div>
                {preview ? (
                  <div className="min-h-[140px] px-4 py-3 rounded-xl border border-transparent bg-white dark:bg-slate-800 shadow-sm text-sm text-slate-700 dark:text-slate-300 leading-relaxed overflow-hidden">
                    {description ? <MarkdownPreview text={description} /> : <p className="text-slate-400 italic">No description provided.</p>}
                  </div>
                ) : (
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Use ## Heading, **bold**, - lists..."
                    rows={6}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none shadow-sm"
                  />
                )}
              </div>

              {/* Subtasks */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    <CheckSquare size={14} /> Subtasks
                  </label>
                  {totalSubtasks > 0 && (
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                      {completedSubtasks} / {totalSubtasks}
                    </span>
                  )}
                </div>

                {totalSubtasks > 0 && (
                  <div className="mb-4">
                    <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 transition-all duration-500 ease-out"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-2 shadow-sm">
                  {subtasks.length > 0 ? (
                    <ul className="space-y-1 mb-2">
                      {subtasks.map((st) => (
                        <li
                          key={st.id}
                          className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg group transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={st.completed}
                            onChange={() => toggleSubtask(st.id)}
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-600 bg-transparent transition-colors cursor-pointer"
                          />
                          <span
                            className={`flex-1 text-sm transition-all duration-200 ${st.completed
                              ? "text-slate-400 dark:text-slate-500 line-through"
                              : "text-slate-700 dark:text-slate-200 font-medium"
                              }`}
                          >
                            {st.title}
                          </span>
                          <button
                            onClick={() => deleteSubtask(st.id)}
                            className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 p-1 transition-all"
                          >
                            <X size={14} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <form onSubmit={handleAddSubtask} className="flex gap-2 px-1 pb-1">
                    <input
                      type="text"
                      value={newSubtask}
                      onChange={(e) => setNewSubtask(e.target.value)}
                      placeholder="Add a new subtask..."
                      className="flex-1 px-3 py-2 text-sm bg-transparent border-none text-slate-700 dark:text-slate-200 outline-none placeholder:text-slate-400"
                    />
                    <button
                      type="submit"
                      disabled={!newSubtask.trim()}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:bg-slate-400 rounded-lg shadow-sm transition-colors"
                    >
                      Add
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Right sidebar */}
            <div className="space-y-6">
              {/* Status */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">
                  Status
                </label>
                <div className="relative shadow-sm rounded-xl">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full appearance-none px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer font-medium shadow-sm"
                  >
                    {STATUS_COLUMNS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">
                  <CalendarDays size={14} className="inline mr-1 -mt-0.5" /> Due Date
                </label>
                <div className="relative shadow-sm rounded-xl">
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full appearance-none px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer font-medium shadow-sm"
                  />
                </div>
              </div>

              {/* Assignee */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">
                  Assignee
                </label>
                <div className="relative shadow-sm rounded-xl">
                  <select
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    className="w-full appearance-none px-4 py-3 pl-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer font-medium shadow-sm"
                  >
                    <option value="">Unassigned</option>
                    {TEAM_MEMBERS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  {assignee ? (
                    <img
                      src={TEAM_MEMBERS.find((m) => m.id === assignee)?.avatar}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full"
                      alt=""
                    />
                  ) : (
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-600" />
                  )}
                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">
                  <Tag size={13} /> Tags
                </label>
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-sm flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-md text-xs font-bold border border-indigo-200 dark:border-indigo-500/20"
                    >
                      {t}
                      <button
                        onClick={() => removeTag(t)}
                        className="hover:text-red-500 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}

                  <form onSubmit={handleAddTag} className="w-full mt-1">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      placeholder="Add tag and press enter..."
                      className="w-full text-xs bg-transparent outline-none text-slate-700 dark:text-slate-300 placeholder:text-slate-400 py-1"
                    />
                  </form>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!title.trim()}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/30 ml-auto max-w-xs"
          >
            {task ? "Save Attributes" : "Create Task"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Draggable Task Card ────────────────────────────────── */
function TaskCard({ task, onClick, isDragOverlay }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id });
  const member = TEAM_MEMBERS.find((m) => m.id === task.assignee);

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700
        shadow-sm hover:shadow-md hover:scale-105 transition-all duration-200 cursor-pointer group
        ${isDragging && !isDragOverlay ? "opacity-30" : ""}
        ${isDragOverlay ? "drag-overlay" : ""}
      `}
      onClick={onClick}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <span
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
            className="mt-0.5 text-slate-300 dark:text-slate-600 hover:text-slate-400 dark:hover:text-slate-500 cursor-grab active:cursor-grabbing shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <GripVertical size={15} />
          </span>
          <div className="flex-1 min-w-0">
            {task.tags && task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {task.tags.map(t => (
                  <span key={t} className="text-[10px] font-bold px-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded">
                    {t}
                  </span>
                ))}
              </div>
            )}
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug line-clamp-3">
              {task.title}
            </p>
            {task.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-1 leading-relaxed">
                {task.description.replace(/[#*`\n]/g, " ").trim()}
              </p>
            )}

            {task.subtasks && task.subtasks.length > 0 && (
              <div className="flex items-center gap-1.5 mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <CheckSquare size={12} />
                <span>
                  {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}
                </span>
              </div>
            )}
          </div>
        </div>
        {member && (
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-700">
            <img
              src={member.avatar}
              alt={member.name}
              className="w-6 h-6 rounded-full shadow-sm"
            />
            <span className="text-xs text-slate-600 dark:text-slate-400 truncate font-medium">
              {member.name}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Droppable Column ───────────────────────────────────── */
function KanbanColumn({ column, tasks, onAddTask, onTaskClick }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div className="flex flex-col min-w-75 max-w-85 shrink-0">
      {/* Column header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-3">
          <div
            className="w-3 h-3 rounded-full shadow-sm"
            style={{ background: column.color }}
          />
          <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
            {column.label}
          </h3>
          <span className="text-xs bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400 px-2.5 py-1 rounded-full font-semibold">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={onAddTask}
          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all duration-200"
          title="Add new task"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={`
          flex-1 rounded-2xl p-3 space-y-3 min-h-75
          transition-all duration-200 border-2 border-transparent
          ${column.bg}
          ${isOver ? "ring-2 ring-indigo-500 border-indigo-400 dark:border-indigo-600 scale-[1.01]" : ""}
        `}
      >
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onClick={() => onTaskClick(task)}
          />
        ))}
        {tasks.length === 0 && (
          <div className="h-32 flex flex-col items-center justify-center text-xs text-slate-400 dark:text-slate-600 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
            <div className="text-2xl mb-2">↓</div>
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Main Board Page ────────────────────────────────────── */
export function BoardPage() {
  const [projects, setProjects] = useLocalStorage(
    "dashboard_projects",
    DEFAULT_PROJECTS,
  );
  const [searchParams] = useSearchParams();
  const [selectedProjectId, setSelectedProjectId] = useState(
    () => searchParams.get("project") || projects[0]?.id || "",
  );
  const { searchQuery } = useSearch();
  const { addNotification } = useNotifications();
  const [taskModal, setTaskModal] = useState(null); // {task | null, defaultStatus}
  const [activeTask, setActiveTask] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const currentProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId),
    [projects, selectedProjectId],
  );

  const tasksByStatus = useMemo(() => {
    let tasks = currentProject?.tasks || [];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      tasks = tasks.filter(t =>
        t.title.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        (t.tags && t.tags.some(tag => tag.toLowerCase().includes(q))) ||
        (TEAM_MEMBERS.find(m => m.id === t.assignee)?.name.toLowerCase().includes(q))
      );
    }

    return {
      todo: tasks.filter((t) => t.status === "todo"),
      inprogress: tasks.filter((t) => t.status === "inprogress"),
      done: tasks.filter((t) => t.status === "done"),
    };
  }, [currentProject, searchQuery]);

  const updateTasks = useCallback(
    (updater) => {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === selectedProjectId
            ? { ...p, tasks: updater(p.tasks || []) }
            : p,
        ),
      );
    },
    [setProjects, selectedProjectId],
  );

  const handleDragStart = (event) => {
    const allTasks = currentProject?.tasks || [];
    setActiveTask(allTasks.find((t) => t.id === event.active.id) || null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;
    const newStatus = over.id;
    if (!STATUS_COLUMNS.find((c) => c.id === newStatus)) return;
    updateTasks((tasks) =>
      tasks.map((t) => {
        if (t.id === active.id) {
          if (t.status !== "done" && newStatus === "done") {
            addNotification("Task Completed! 🎉", `"${t.title}" was moved to Done.`);
          }
          return { ...t, status: newStatus };
        }
        return t;
      }),
    );
  };

  const openNewTask = (defaultStatus = "todo") => {
    setTaskModal({ task: null, defaultStatus });
  };

  const handleSaveTask = ({ title, description, status, assignee, dueDate, tags, subtasks }) => {
    if (taskModal?.task) {
      // Edit
      updateTasks((tasks) =>
        tasks.map((t) =>
          t.id === taskModal.task.id
            ? { ...t, title, description, status, assignee, dueDate, tags, subtasks }
            : t,
        ),
      );
    } else {
      // New
      const newTask = {
        id: `task-${Date.now()}`,
        title,
        description,
        assignee,
        dueDate,
        tags: tags || [],
        subtasks: subtasks || [],
        status: taskModal?.defaultStatus || status,
        createdAt: new Date().toISOString(),
      };
      updateTasks((tasks) => [...tasks, newTask]);
      addNotification("New Task Created 📝", `"${title}" has been added to the board.`);
    }
    setTaskModal(null);
  };

  const handleDeleteTask = () => {
    if (!taskModal?.task) return;
    updateTasks((tasks) => tasks.filter((t) => t.id !== taskModal.task.id));
    setTaskModal(null);
  };

  /* CSV Export */
  const exportCSV = () => {
    const tasks = currentProject?.tasks || [];
    const rows = [
      ["ID", "Title", "Status", "Assignee", "Created At"],
      ...tasks.map((t) => [
        t.id,
        `"${t.title.replace(/"/g, '""')}"`,
        t.status,
        TEAM_MEMBERS.find((m) => m.id === t.assignee)?.name || "",
        t.createdAt,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentProject?.name || "tasks"}-export.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 min-h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">
            Board
          </h2>
          <p className="text-base text-slate-500 dark:text-slate-400">
            Drag tasks between columns to update status
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
          {/* Project selector */}
          <div className="relative w-full sm:w-auto">
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="appearance-none w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer font-medium"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          </div>

          <button
            onClick={exportCSV}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all duration-200 whitespace-nowrap"
          >
            <Download size={16} /> CSV
          </button>

          <button
            onClick={() => openNewTask("todo")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-sm font-bold transition-all duration-200 shadow-lg shadow-indigo-500/40 whitespace-nowrap"
          >
            <Plus size={16} /> New Task
          </button>
        </div>
      </div>

      {/* Kanban columns */}
      {currentProject ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6 overflow-x-auto pb-4 pr-4">
            {STATUS_COLUMNS.map((col) => (
              <KanbanColumn
                key={col.id}
                column={col}
                tasks={tasksByStatus[col.id] || []}
                onAddTask={() => openNewTask(col.id)}
                onTaskClick={(task) =>
                  setTaskModal({ task, defaultStatus: task.status })
                }
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <TaskCard task={activeTask} onClick={() => { }} isDragOverlay />
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="text-center py-24 px-6 rounded-2xl bg-slate-100/50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700/50">
          <div className="text-5xl mb-4">📦</div>
          <p className="font-bold text-lg text-slate-700 dark:text-slate-300">
            No projects found
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Create a project to get started
          </p>
        </div>
      )}

      {/* Task modal */}
      {taskModal !== null && (
        <TaskModal
          task={taskModal.task}
          projectId={selectedProjectId}
          onClose={() => setTaskModal(null)}
          onSave={handleSaveTask}
          onDelete={taskModal.task ? handleDeleteTask : undefined}
        />
      )}
    </div>
  );
}
