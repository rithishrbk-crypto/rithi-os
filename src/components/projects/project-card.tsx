import Link from "next/link";
import { Link2, ExternalLink, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatDate } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

const statusVariant = {
  idea: "outline",
  planning: "default",
  in_progress: "accent",
  on_hold: "warning",
  completed: "success",
  archived: "outline",
} as const;

export function ProjectCard({ project }: { project: Tables<"projects"> }) {
  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="h-full transition-all hover:-translate-y-0.5 hover:border-primary/40">
        <CardContent className="p-5">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold">{project.name}</h3>
            <Badge variant={statusVariant[project.status]} className="shrink-0">
              {project.status.replace("_", " ")}
            </Badge>
          </div>
          {project.description && <p className="mb-3 line-clamp-2 text-xs text-muted-foreground">{project.description}</p>}

          {project.tech_stack.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {project.tech_stack.slice(0, 4).map((t) => (
                <Badge key={t} variant="outline" className="text-[10px]">
                  {t}
                </Badge>
              ))}
            </div>
          )}

          <Progress value={project.progress} indicatorClassName="from-accent to-primary" />
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>{Math.round(project.progress)}% complete</span>
            {project.deadline && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" /> {formatDate(project.deadline)}
              </span>
            )}
          </div>

          {(project.github_url || project.live_url) && (
            <div className="mt-3 flex gap-3 border-t border-border/60 pt-3 text-xs text-muted-foreground">
              {project.github_url && (
                <span className="flex items-center gap-1">
                  <Link2 className="h-3 w-3" /> GitHub
                </span>
              )}
              {project.live_url && (
                <span className="flex items-center gap-1">
                  <ExternalLink className="h-3 w-3" /> Live
                </span>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
