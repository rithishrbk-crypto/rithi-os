"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Link2, ExternalLink, Trash2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate } from "@/lib/utils";
import { updateProjectProgress, updateProjectStatus, deleteProject } from "@/lib/actions/projects";
import type { Tables } from "@/types/database.types";

export function OverviewPanel({ project }: { project: Tables<"projects"> }) {
  const router = useRouter();
  const [progress, setProgress] = useState(project.progress);

  async function handleProgressCommit() {
    const res = await updateProjectProgress(project.id, progress);
    if (res?.error) toast.error(res.error);
    else toast.success("Progress updated");
  }

  async function handleStatusChange(status: string) {
    const res = await updateProjectStatus(project.id, status);
    if (res?.error) toast.error(res.error);
    else toast.success("Status updated");
  }

  async function handleDelete() {
    if (!confirm(`Delete "${project.name}"? This can't be undone.`)) return;
    const res = await deleteProject(project.id);
    if (res?.error) toast.error(res.error);
    else {
      toast.success("Project deleted");
      router.push("/projects");
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>About</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{project.description || "No description yet."}</p>
          {project.tech_stack.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {project.tech_stack.map((t) => (
                <Badge key={t} variant="outline">
                  {t}
                </Badge>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-3 text-sm">
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary hover:underline">
                <Link2 className="h-4 w-4" /> Repository
              </a>
            )}
            {project.live_url && (
              <a href={project.live_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-accent hover:underline">
                <ExternalLink className="h-4 w-4" /> Live demo
              </a>
            )}
          </div>
          {project.deadline && <p className="text-xs text-muted-foreground">Deadline: {formatDate(project.deadline)}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Status &amp; Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Status</label>
            <Select defaultValue={project.status} onValueChange={handleStatusChange}>
              <SelectTrigger>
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
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-medium text-muted-foreground">Progress</label>
              <span>{progress}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              onMouseUp={handleProgressCommit}
              onTouchEnd={handleProgressCommit}
              className="w-full accent-primary"
            />
          </div>
          <Button variant="destructive" size="sm" className="w-full" onClick={handleDelete}>
            <Trash2 /> Delete project
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
