"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, FileText, Trash2, CheckCircle2, Circle, Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { createAssignment, deleteAssignment, updateAssignmentStatus } from "@/lib/actions/college";
import { cn, formatDate, relativeTime } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;
type Assignment = Tables<"assignments"> & { subjects: Tables<"subjects"> | null };

const priorityVariant = { low: "outline", medium: "default", high: "warning", urgent: "danger" } as const;

export function AssignmentsTab({ assignments, subjects }: { assignments: Assignment[]; subjects: Tables<"subjects">[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createAssignment(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Assignment added");
      setOpen(false);
    }
  }, [state]);

  async function cycleStatus(a: Assignment) {
    const next = a.status === "todo" ? "in_progress" : a.status === "in_progress" ? "done" : "todo";
    const res = await updateAssignmentStatus(a.id, next);
    if (res?.error) toast.error(res.error);
  }

  async function handleDelete(id: string) {
    const res = await deleteAssignment(id);
    if (res?.error) toast.error(res.error);
    else toast.success("Assignment removed");
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus /> Add Assignment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add assignment</DialogTitle>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" placeholder="Assignment 3 — Graph Algorithms" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" placeholder="Details, requirements…" rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-3">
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
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="deadline">Deadline</Label>
                <Input id="deadline" name="deadline" type="datetime-local" />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" loading={pending}>
                  Add assignment
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Hidden select uses a native <select> under the hood via Radix; ensure a name is submitted */}
      {assignments.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
          <FileText className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No assignments tracked yet.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {assignments.map((a) => (
            <Card key={a.id}>
              <CardContent className="flex items-center gap-3 p-4">
                <button onClick={() => cycleStatus(a)} className="shrink-0">
                  {a.status === "done" ? (
                    <CheckCircle2 className="h-5 w-5 text-success" />
                  ) : a.status === "in_progress" ? (
                    <Clock className="h-5 w-5 text-warning" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-sm font-medium", a.status === "done" && "text-muted-foreground line-through")}>
                    {a.title}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    {a.subjects && <span>{a.subjects.name}</span>}
                    {a.deadline && (
                      <span>
                        · Due {formatDate(a.deadline)} ({relativeTime(a.deadline)})
                      </span>
                    )}
                  </div>
                </div>
                <Badge variant={priorityVariant[a.priority]} className="shrink-0">
                  {a.priority}
                </Badge>
                <button
                  onClick={() => handleDelete(a.id)}
                  className="shrink-0 rounded-lg p-1.5 text-muted-foreground/60 hover:bg-danger/10 hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
