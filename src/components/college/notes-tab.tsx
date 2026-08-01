"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, StickyNote, Trash2, Pin, PinOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { createNote, deleteNote, togglePinNote } from "@/lib/actions/college";
import { relativeTime } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;
type Note = Tables<"notes"> & { subjects: Tables<"subjects"> | null };

export function NotesTab({ notes, subjects }: { notes: Note[]; subjects: Tables<"subjects">[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createNote(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Note added");
      setOpen(false);
    }
  }, [state]);

  const sorted = [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  async function handlePin(note: Note) {
    const res = await togglePinNote(note.id, !note.pinned);
    if (res?.error) toast.error(res.error);
  }

  async function handleDelete(id: string) {
    const res = await deleteNote(id);
    if (res?.error) toast.error(res.error);
    else toast.success("Note deleted");
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus /> Add Note
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add note</DialogTitle>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" placeholder="Lecture 8 — Recursion" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="subject_id">Subject</Label>
                <Select name="subject_id">
                  <SelectTrigger id="subject_id">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="content">Content</Label>
                <Textarea id="content" name="content" placeholder="Write your notes…" rows={5} />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" loading={pending}>
                  Save note
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {sorted.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
          <StickyNote className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No notes yet. Capture your first lecture summary.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((note) => (
            <Card key={note.id}>
              <CardContent className="p-4">
                <div className="mb-1.5 flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{note.title}</p>
                  <div className="flex shrink-0 items-center gap-1">
                    <button onClick={() => handlePin(note)} className="rounded-lg p-1 text-muted-foreground/60 hover:bg-white/5 hover:text-warning">
                      {note.pinned ? <Pin className="h-3.5 w-3.5 fill-current" /> : <PinOff className="h-3.5 w-3.5" />}
                    </button>
                    <button onClick={() => handleDelete(note.id)} className="rounded-lg p-1 text-muted-foreground/60 hover:bg-danger/10 hover:text-danger">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {note.content && <p className="line-clamp-3 text-xs text-muted-foreground">{note.content}</p>}
                <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground/70">
                  <span>{note.subjects?.name ?? "General"}</span>
                  <span>{relativeTime(note.created_at)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
