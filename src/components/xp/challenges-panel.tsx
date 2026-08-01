"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Swords, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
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
import { createChallenge, incrementChallenge } from "@/lib/actions/xp";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean; justCompleted?: boolean } | undefined;

export function ChallengesPanel({ challenges }: { challenges: Tables<"challenges">[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createChallenge(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Challenge created");
      setOpen(false);
    }
  }, [state]);

  async function handleProgress(id: string) {
    const res = await incrementChallenge(id);
    if (res?.error) toast.error(res.error);
    else if (res?.justCompleted) toast.success("Challenge complete! XP awarded 🎉");
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus /> New Challenge
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New challenge</DialogTitle>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" placeholder="Complete 15 tasks" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="period">Period</Label>
                  <Select name="period" defaultValue="weekly">
                    <SelectTrigger id="period">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="target_count">Target count</Label>
                  <Input id="target_count" name="target_count" type="number" defaultValue={5} min={1} required />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="xp_reward">XP reward</Label>
                <Input id="xp_reward" name="xp_reward" type="number" defaultValue={50} min={1} required />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" loading={pending}>
                  Create
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {challenges.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
          <Swords className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No active challenges. Set one to build momentum.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {challenges.map((c) => (
            <Card key={c.id}>
              <CardContent className="p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{c.title}</p>
                  <Badge variant={c.completed ? "success" : "outline"}>{c.period}</Badge>
                </div>
                <Progress value={(c.progress_count / c.target_count) * 100} />
                <div className="mt-1.5 flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {c.progress_count}/{c.target_count}
                  </span>
                  <span>+{c.xp_reward} XP</span>
                </div>
                {!c.completed && (
                  <Button size="sm" variant="outline" className="mt-3 w-full" onClick={() => handleProgress(c.id)}>
                    <Check className="h-3.5 w-3.5" /> Log progress
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
