"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Tag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { createVersion } from "@/lib/actions/projects";
import { formatDate } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;

export function VersionsPanel({ projectId, versions }: { projectId: string; versions: Tables<"project_versions">[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createVersion(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Version logged");
      setOpen(false);
    }
  }, [state]);

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus /> Log Version
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log a version</DialogTitle>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <input type="hidden" name="project_id" value={projectId} />
              <div className="space-y-1.5">
                <Label htmlFor="version_label">Version</Label>
                <Input id="version_label" name="version_label" placeholder="v1.2.0" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="changelog">Changelog</Label>
                <Textarea id="changelog" name="changelog" rows={3} placeholder="What changed?" />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" loading={pending}>
                  Save
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {versions.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
          <Tag className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No versions logged yet.</p>
        </div>
      ) : (
        <div className="relative space-y-0 border-l border-border pl-5">
          {versions.map((v) => (
            <div key={v.id} className="relative pb-6">
              <span className="absolute -left-[26px] top-1 h-3 w-3 rounded-full bg-gradient-to-br from-primary to-accent" />
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">{v.version_label}</span>
                <span className="text-xs text-muted-foreground">{v.released_at && formatDate(v.released_at)}</span>
              </div>
              {v.changelog && <p className="mt-1 text-sm text-muted-foreground">{v.changelog}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
