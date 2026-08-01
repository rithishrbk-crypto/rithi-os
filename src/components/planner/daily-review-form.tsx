"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { NotebookPen, Smile } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { saveDailyReview } from "@/lib/actions/planner";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;

const MOODS = [
  { value: 1, emoji: "😞" },
  { value: 2, emoji: "😕" },
  { value: 3, emoji: "😐" },
  { value: 4, emoji: "🙂" },
  { value: 5, emoji: "😄" },
];

export function DailyReviewForm({ existing }: { existing: Tables<"daily_reviews"> | null }) {
  const [mood, setMood] = useState(existing?.mood_rating ?? 3);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await saveDailyReview(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) toast.success("Daily review saved");
  }, [state]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <NotebookPen className="h-4 w-4 text-accent" />
          Daily Review
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="mood_rating" value={mood} />
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5">
              <Smile className="h-3.5 w-3.5" /> How did today feel?
            </Label>
            <div className="flex gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMood(m.value)}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl border border-border text-lg transition-all",
                    mood === m.value && "border-primary bg-primary/15 scale-110"
                  )}
                >
                  {m.emoji}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="wins">Wins today</Label>
            <Textarea id="wins" name="wins" rows={2} defaultValue={existing?.wins ?? ""} placeholder="What went well?" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="challenges">Challenges</Label>
            <Textarea id="challenges" name="challenges" rows={2} defaultValue={existing?.challenges ?? ""} placeholder="What was hard?" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tomorrow_focus">Tomorrow&apos;s focus</Label>
            <Textarea id="tomorrow_focus" name="tomorrow_focus" rows={2} defaultValue={existing?.tomorrow_focus ?? ""} placeholder="Top priority for tomorrow" />
          </div>
          <Button type="submit" loading={pending} className="w-full">
            Save review
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
