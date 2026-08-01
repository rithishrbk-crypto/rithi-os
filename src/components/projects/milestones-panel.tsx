"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, CheckCircle2, Circle, Flag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { cn, formatDate } from "@/lib/utils";
import { createMilestone, toggleMilestone } from "@/lib/actions/projects";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;

export function MilestonesPanel({ projectId, milestones }: { projectId: string; milestones: Tables<"project_milestones">[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createMilestone(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Milestone added");
      setOpen(false);
    }
  }, [state]);

  async function handleToggle(m: Tables<"project_milestones">) {
    const res = await toggleMilestone(m.id, !m.completed, projectId);
    if (res?.error) toast.error(res.error);
    else if (!m.completed) toast.success("+25 XP earned!");
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus /> Add Milestone
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add milestone</DialogTitle>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <input type="hidden" name="project_id" value={projectId} />
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" placeholder="Ship MVP" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="due_date">Due date</Label>
                <Input id="due_date" name="due_date" type="date" />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" loading={pending}>
                  Add
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {milestones.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
          <Flag className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No milestones yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {milestones.map((m) => (
            <Card key={m.id}>
              <CardContent className="flex items-center gap-3 p-3.5">
                <button onClick={() => handleToggle(m)}>
                  {m.completed ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                </button>
                <span className={cn("flex-1 text-sm", m.completed && "text-muted-foreground line-through")}>{m.title}</span>
                {m.due_date && <span className="text-xs text-muted-foreground">{formatDate(m.due_date)}</span>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
