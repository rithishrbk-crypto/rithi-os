"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, CheckCircle2, Circle, ListChecks } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { createFollowUp, toggleFollowUp } from "@/lib/actions/freelance";
import { cn, formatDate } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;
type FollowUp = Tables<"follow_ups"> & { clients: Tables<"clients"> | null };

export function FollowUpsTab({ followUps, clients }: { followUps: FollowUp[]; clients: Tables<"clients">[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createFollowUp(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Follow-up added");
      setOpen(false);
    }
  }, [state]);

  async function handleToggle(f: FollowUp) {
    const res = await toggleFollowUp(f.id, !f.completed);
    if (res?.error) toast.error(res.error);
  }

  const sorted = [...followUps].sort((a, b) => Number(a.completed) - Number(b.completed));

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus /> Add Follow-up
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add follow-up</DialogTitle>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="note">Note</Label>
                <Input id="note" name="note" placeholder="Check in about the proposal" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="client_id">Client</Label>
                  <Select name="client_id">
                    <SelectTrigger id="client_id">
                      <SelectValue placeholder="None" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="due_date">Due date</Label>
                  <Input id="due_date" name="due_date" type="date" />
                </div>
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

      {sorted.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
          <ListChecks className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No follow-ups pending.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map((f) => (
            <Card key={f.id}>
              <CardContent className="flex items-center gap-3 p-3.5">
                <button onClick={() => handleToggle(f)}>
                  {f.completed ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-sm", f.completed && "text-muted-foreground line-through")}>{f.note}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {f.clients && <span>{f.clients.name}</span>}
                    {f.due_date && <span>· {formatDate(f.due_date)}</span>}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
