"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Lightbulb, NotebookText, Send } from "lucide-react";

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createProjectNote, createProjectIdea } from "@/lib/actions/projects";
import { relativeTime } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;

function QuickCapture({
  projectId,
  action,
  placeholder,
}: {
  projectId: string;
  action: (formData: FormData) => Promise<ActionResult>;
  placeholder: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => await action(formData),
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex gap-2">
      <input type="hidden" name="project_id" value={projectId} />
      <Textarea name="content" placeholder={placeholder} rows={2} required className="flex-1" />
      <Button type="submit" size="icon" loading={pending} className="shrink-0">
        <Send className="h-4 w-4" />
      </Button>
    </form>
  );
}

export function NotesIdeasPanel({
  projectId,
  notes,
  ideas,
}: {
  projectId: string;
  notes: Tables<"project_notes">[];
  ideas: Tables<"project_ideas">[];
}) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <NotebookText className="h-4 w-4 text-primary" /> Notes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <QuickCapture projectId={projectId} action={createProjectNote} placeholder="Jot down a note…" />
          <div className="space-y-2">
            {notes.map((n) => (
              <div key={n.id} className="rounded-xl border border-border/60 bg-surface/30 p-3">
                <p className="text-sm">{n.content}</p>
                <p className="mt-1 text-[11px] text-muted-foreground/70">{relativeTime(n.created_at)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <Lightbulb className="h-4 w-4 text-warning" /> Ideas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <QuickCapture projectId={projectId} action={createProjectIdea} placeholder="Capture an idea…" />
          <div className="space-y-2">
            {ideas.map((idea) => (
              <div key={idea.id} className="rounded-xl border border-border/60 bg-surface/30 p-3">
                <p className="text-sm">{idea.content}</p>
                <p className="mt-1 text-[11px] text-muted-foreground/70">{relativeTime(idea.created_at)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
