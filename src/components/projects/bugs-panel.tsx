"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Bug } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { createBug, toggleBugStatus } from "@/lib/actions/projects";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;
const severityVariant = { low: "outline", medium: "default", high: "warning", urgent: "danger" } as const;

export function BugsPanel({ projectId, bugs }: { projectId: string; bugs: Tables<"project_bugs">[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createBug(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Bug logged");
      setOpen(false);
    }
  }, [state]);

  async function handleResolve(bug: Tables<"project_bugs">) {
    const next = bug.status === "done" ? "todo" : "done";
    const res = await toggleBugStatus(bug.id, next, projectId);
    if (res?.error) toast.error(res.error);
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus /> Log Bug
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log a bug</DialogTitle>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <input type="hidden" name="project_id" value={projectId} />
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" placeholder="Login button unresponsive on Safari" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" rows={3} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="severity">Severity</Label>
                <Select name="severity" defaultValue="medium">
                  <SelectTrigger id="severity">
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
                  Log bug
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {bugs.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
          <Bug className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No bugs logged. Long may it last.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {bugs.map((bug) => (
            <Card key={bug.id}>
              <CardContent className="flex items-center gap-3 p-3.5">
                <input type="checkbox" checked={bug.status === "done"} onChange={() => handleResolve(bug)} className="h-4 w-4 accent-primary" />
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm ${bug.status === "done" ? "text-muted-foreground line-through" : ""}`}>{bug.title}</p>
                  {bug.description && <p className="line-clamp-1 text-xs text-muted-foreground">{bug.description}</p>}
                </div>
                <Badge variant={severityVariant[bug.severity]}>{bug.severity}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
