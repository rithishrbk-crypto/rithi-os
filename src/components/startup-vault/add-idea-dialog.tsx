"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { createStartupIdea } from "@/lib/actions/startup-vault";

type ActionResult = { error?: string; success?: boolean } | undefined;

export function AddIdeaDialog() {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createStartupIdea(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Idea saved to the vault");
      setOpen(false);
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus /> New Idea
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>New startup idea</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[65vh] pr-3">
          <form id="idea-form" action={formAction} className="space-y-4 pb-1">
            <div className="space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" placeholder="Idea name" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="problem">Problem</Label>
              <Textarea id="problem" name="problem" rows={2} placeholder="What problem does this solve?" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="solution">Solution</Label>
              <Textarea id="solution" name="solution" rows={2} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="target_users">Target users</Label>
              <Input id="target_users" name="target_users" placeholder="Who is this for?" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="competitors">Competitors</Label>
              <Input id="competitors" name="competitors" placeholder="Who else is doing this?" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="revenue_model">Revenue model</Label>
              <Input id="revenue_model" name="revenue_model" placeholder="Subscription, one-time, ads…" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mvp_notes">MVP</Label>
              <Textarea id="mvp_notes" name="mvp_notes" rows={2} placeholder="What's the smallest version?" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="roadmap">Roadmap</Label>
              <Textarea id="roadmap" name="roadmap" rows={2} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="research_notes">Research notes</Label>
              <Textarea id="research_notes" name="research_notes" rows={2} />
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
          </form>
        </ScrollArea>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="ghost">
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" form="idea-form" loading={pending}>
            Save idea
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
