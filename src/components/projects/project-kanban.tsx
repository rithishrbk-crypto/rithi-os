"use client";

import { useActionState, useEffect, useState } from "react";
import { DndContext, DragOverlay, useDraggable, useDroppable, type DragEndEvent } from "@dnd-kit/core";
import { toast } from "sonner";
import { GripVertical, Trash2, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { createKanbanCard, moveKanbanCard, deleteKanbanCard } from "@/lib/actions/projects";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;
const priorityVariant = { low: "outline", medium: "default", high: "warning", urgent: "danger" } as const;

function KanbanCard({ card }: { card: Tables<"project_kanban_cards">; dragging?: boolean }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: card.id });

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    const res = await deleteKanbanCard(card.id, card.project_id);
    if (res?.error) toast.error(res.error);
  }

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "group flex items-start gap-2 rounded-xl border border-border/60 bg-surface/40 p-3",
        isDragging && "opacity-90 shadow-2xl shadow-black/40"
      )}
    >
      <button {...listeners} {...attributes} className="mt-0.5 cursor-grab touch-none text-muted-foreground/40 hover:text-muted-foreground active:cursor-grabbing">
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{card.title}</p>
        {card.description && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{card.description}</p>}
        <Badge variant={priorityVariant[card.priority]} className="mt-1.5">
          {card.priority}
        </Badge>
      </div>
      <button onClick={handleDelete} className="text-muted-foreground/60 opacity-0 transition-opacity hover:text-danger group-hover:opacity-100">
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function KanbanColumn({
  column,
  cards,
  onAddCard,
}: {
  column: Tables<"project_kanban_columns">;
  cards: Tables<"project_kanban_cards">[];
  onAddCard: (columnId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      ref={setNodeRef}
      className={cn("glass flex min-h-[280px] flex-col rounded-2xl p-3 transition-colors", isOver && "border-primary/50 bg-primary/5")}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <h3 className="text-sm font-semibold">{column.name}</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{cards.length}</span>
          <button onClick={() => onAddCard(column.id)} className="rounded-lg p-1 text-muted-foreground hover:bg-white/5 hover:text-primary">
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <div className="flex-1 space-y-2">
        {cards.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">No cards</p>
        ) : (
          cards.map((card) => <KanbanCard key={card.id} card={card} />)
        )}
      </div>
    </div>
  );
}

export function ProjectKanban({
  projectId,
  columns,
  initialCards,
}: {
  projectId: string;
  columns: Tables<"project_kanban_columns">[];
  initialCards: Tables<"project_kanban_cards">[];
}) {
  const [cards, setCards] = useState(initialCards);
  const [dialogColumnId, setDialogColumnId] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createKanbanCard(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Card added");
      setDialogColumnId(null);
    }
  }, [state]);

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const newColumnId = String(over.id);
    const card = cards.find((c) => c.id === active.id);
    if (!card || card.column_id === newColumnId) return;

    setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, column_id: newColumnId } : c)));
    const res = await moveKanbanCard(card.id, newColumnId, projectId);
    if (res?.error) {
      toast.error(res.error);
      setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, column_id: card.column_id } : c)));
    }
  }

  return (
    <>
      <DndContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {columns.map((col) => (
            <KanbanColumn
              key={col.id}
              column={col}
              cards={cards.filter((c) => c.column_id === col.id)}
              onAddCard={setDialogColumnId}
            />
          ))}
        </div>
        <DragOverlay />
      </DndContext>

      <Dialog open={!!dialogColumnId} onOpenChange={(o) => !o && setDialogColumnId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add card</DialogTitle>
          </DialogHeader>
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="project_id" value={projectId} />
            <input type="hidden" name="column_id" value={dialogColumnId ?? ""} />
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" rows={2} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="priority">Priority</Label>
              <Select name="priority" defaultValue="medium">
                <SelectTrigger id="priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="ghost">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" loading={pending}>
                Add card
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
