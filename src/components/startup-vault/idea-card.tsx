"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Trash2, Users, Coins, TrendingUp } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { updateStartupStatus, deleteStartupIdea } from "@/lib/actions/startup-vault";
import type { Tables } from "@/types/database.types";

const priorityVariant = { low: "outline", medium: "default", high: "warning", urgent: "danger" } as const;
const statusVariant = { idea: "outline", planning: "default", in_progress: "accent", on_hold: "warning", completed: "success", archived: "outline" } as const;

export function IdeaCard({ idea }: { idea: Tables<"startup_ideas"> }) {
  const [open, setOpen] = useState(false);

  async function handleStatusChange(status: string) {
    const res = await updateStartupStatus(idea.id, status);
    if (res?.error) toast.error(res.error);
  }

  async function handleDelete() {
    const res = await deleteStartupIdea(idea.id);
    if (res?.error) toast.error(res.error);
    else {
      toast.success("Idea removed");
      setOpen(false);
    }
  }

  return (
    <>
      <Card className="cursor-pointer transition-all hover:-translate-y-0.5 hover:border-primary/40" onClick={() => setOpen(true)}>
        <CardContent className="p-4">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold">{idea.name}</h3>
            <Badge variant={statusVariant[idea.status]} className="shrink-0">
              {idea.status.replace("_", " ")}
            </Badge>
          </div>
          {idea.problem && <p className="line-clamp-2 text-xs text-muted-foreground">{idea.problem}</p>}
          <div className="mt-3 flex items-center justify-between">
            <Badge variant={priorityVariant[idea.priority]}>{idea.priority}</Badge>
            {idea.revenue_model && (
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <Coins className="h-3 w-3" /> {idea.revenue_model}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh]" onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>{idea.name}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-3">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Select defaultValue={idea.status} onValueChange={handleStatusChange}>
                  <SelectTrigger className="h-8 w-40 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="idea">Idea</SelectItem>
                    <SelectItem value="planning">Planning</SelectItem>
                    <SelectItem value="in_progress">In progress</SelectItem>
                    <SelectItem value="on_hold">On hold</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
                <Badge variant={priorityVariant[idea.priority]}>{idea.priority} priority</Badge>
              </div>

              {idea.problem && <Field label="Problem" value={idea.problem} />}
              {idea.solution && <Field label="Solution" value={idea.solution} />}
              {idea.target_users && (
                <Field label="Target users" value={idea.target_users} icon={<Users className="h-3.5 w-3.5" />} />
              )}
              {idea.competitors && <Field label="Competitors" value={idea.competitors} />}
              {idea.revenue_model && (
                <Field label="Revenue model" value={idea.revenue_model} icon={<TrendingUp className="h-3.5 w-3.5" />} />
              )}
              {idea.mvp_notes && <Field label="MVP" value={idea.mvp_notes} />}
              {idea.roadmap && <Field label="Roadmap" value={idea.roadmap} />}
              {idea.research_notes && <Field label="Research notes" value={idea.research_notes} />}
            </div>
          </ScrollArea>
          <Button variant="destructive" size="sm" onClick={handleDelete}>
            <Trash2 /> Delete idea
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Field({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        {icon}
        {label}
      </p>
      <p className="text-sm">{value}</p>
    </div>
  );
}
