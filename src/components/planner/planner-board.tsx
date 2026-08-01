"use client";

import { useState } from "react";
import { DndContext, DragOverlay, useDraggable, useDroppable, type DragEndEvent } from "@dnd-kit/core";
import { toast } from "sonner";
import { GripVertical, Trash2, Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { updateTaskStatus, deleteTask } from "@/lib/actions/planner";
import type { Tables, TaskStatus } from "@/types/database.types";

const COLUMNS: { id: TaskStatus; label: string; accent: string }[] = [
  { id: "todo", label: "To Do", accent: "text-muted-foreground" },
  { id: "in_progress", label: "In Progress", accent: "text-warning" },
  { id: "done", label: "Done", accent: "text-success" },
];

const priorityVariant = { low: "outline", medium: "default", high: "warning", urgent: "danger" } as const;

function TaskCard({ task, dragging = false }: { task: Tables<"tasks">; dragging?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id });

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    const res = await deleteTask(task.id);
    if (res?.error) toast.error(res.error);
  }

  return (
    <div
      ref={setNodeRef}
      style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined}
      className={cn(
        "group flex items-start gap-2 rounded-xl border border-border/60 bg-surface/40 p-3 transition-shadow",
        (isDragging || dragging) && "shadow-2xl shadow-black/40 opacity-90"
      )}
    >
      <button {...listeners} {...attributes} className="mt-0.5 cursor-grab touch-none text-muted-foreground/40 hover:text-muted-foreground active:cursor-grabbing">
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{task.title}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Badge variant={priorityVariant[task.priority]}>{task.priority}</Badge>
          <Badge variant="outline">{task.category}</Badge>
          {task.duration_minutes && (
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock className="h-3 w-3" /> {task.duration_minutes}m
            </span>
          )}
        </div>
      </div>
      <button onClick={handleDelete} className="opacity-0 transition-opacity group-hover:opacity-100 text-muted-foreground/60 hover:text-danger">
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function Column({ id, label, accent, tasks }: { id: TaskStatus; label: string; accent: string; tasks: Tables<"tasks">[] }) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "glass flex min-h-[320px] flex-col rounded-2xl p-3 transition-colors",
        isOver && "border-primary/50 bg-primary/5"
      )}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <h3 className={cn("text-sm font-semibold", accent)}>{label}</h3>
        <span className="text-xs text-muted-foreground">{tasks.length}</span>
      </div>
      <div className="flex-1 space-y-2">
        {tasks.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">Drop tasks here</p>
        ) : (
          tasks.map((task) => <TaskCard key={task.id} task={task} />)
        )}
      </div>
    </div>
  );
}

export function PlannerBoard({ initialTasks }: { initialTasks: Tables<"tasks">[] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [activeId, setActiveId] = useState<string | null>(null);

  async function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const newStatus = over.id as TaskStatus;
    const task = tasks.find((t) => t.id === active.id);
    if (!task || task.status === newStatus) return;

    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t)));
    const res = await updateTaskStatus(task.id, newStatus);
    if (res?.error) {
      toast.error(res.error);
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t)));
    } else if (newStatus === "done") {
      toast.success(`+${task.xp_value} XP earned!`);
    }
  }

  const activeTask = tasks.find((t) => t.id === activeId);

  return (
    <DndContext onDragStart={(e) => setActiveId(String(e.active.id))} onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {COLUMNS.map((col) => (
          <Column key={col.id} id={col.id} label={col.label} accent={col.accent} tasks={tasks.filter((t) => t.status === col.id)} />
        ))}
      </div>
      <DragOverlay>{activeTask ? <TaskCard task={activeTask} dragging /> : null}</DragOverlay>
    </DndContext>
  );
}
