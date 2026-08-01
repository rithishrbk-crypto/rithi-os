"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, CheckCircle2, Circle, Trash2, ChevronDown } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn, formatDate } from "@/lib/utils";
import { createGoalMilestone, toggleGoalMilestone, deleteGoal } from "@/lib/actions/goals";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;
type Goal = Tables<"goals"> & { goal_milestones: Tables<"goal_milestones">[] };

export function GoalCard({ goal }: { goal: Goal }) {
  const [expanded, setExpanded] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createGoalMilestone(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
  }, [state]);

  async function handleToggle(m: Tables<"goal_milestones">) {
    const res = await toggleGoalMilestone(m.id, !m.completed, goal.id);
    if (res?.error) toast.error(res.error);
  }

  async function handleDelete() {
    const res = await deleteGoal(goal.id);
    if (res?.error) toast.error(res.error);
    else toast.success("Goal removed");
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="mb-2 flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-medium">{goal.title}</p>
            {goal.description && <p className="mt-0.5 text-xs text-muted-foreground">{goal.description}</p>}
          </div>
          <button onClick={handleDelete} className="shrink-0 rounded-lg p-1 text-muted-foreground/60 hover:bg-danger/10 hover:text-danger">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <Progress value={goal.completion_percent} />
        <div className="mt-1.5 flex items-center justify-between text-xs text-muted-foreground">
          <span>{Math.round(goal.completion_percent)}% complete</span>
          {goal.deadline && <span>Due {formatDate(goal.deadline)}</span>}
        </div>

        <button
          onClick={() => setExpanded((e) => !e)}
          className="mt-3 flex w-full items-center justify-between rounded-lg px-1 py-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <span>
            {goal.goal_milestones.length} milestone{goal.goal_milestones.length !== 1 && "s"}
          </span>
          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", expanded && "rotate-180")} />
        </button>

        {expanded && (
          <div className="mt-2 space-y-1.5 border-t border-border/60 pt-2">
            {goal.goal_milestones.map((m) => (
              <button key={m.id} onClick={() => handleToggle(m)} className="flex w-full items-center gap-2 rounded-lg px-1 py-1 text-left hover:bg-white/5">
                {m.completed ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> : <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />}
                <span className={cn("text-sm", m.completed && "text-muted-foreground line-through")}>{m.title}</span>
              </button>
            ))}
            <form action={formAction} className="flex items-center gap-2 pt-1">
              <input type="hidden" name="goal_id" value={goal.id} />
              <Input name="title" placeholder="Add milestone…" className="h-8 text-xs" required />
              <Button type="submit" size="icon-sm" loading={pending}>
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </form>
          </div>
        )}

        <Badge variant="outline" className="mt-3">
          {goal.timeframe}
        </Badge>
      </CardContent>
    </Card>
  );
}
