import Link from "next/link";
import { Target, Rocket, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type { Tables } from "@/types/database.types";

export function CurrentGoalWidget({ goal }: { goal: Tables<"goals"> | null }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Target className="h-4 w-4 text-success" />
          Current Goal
        </CardTitle>
        <Link href="/goals" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">
          All goals <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>
      <CardContent>
        {goal ? (
          <div>
            <div className="mb-1 flex items-center justify-between">
              <p className="truncate text-sm font-medium">{goal.title}</p>
              <Badge variant="success">{goal.timeframe}</Badge>
            </div>
            <Progress value={goal.completion_percent} className="mt-3" />
            <p className="mt-1.5 text-xs text-muted-foreground">{Math.round(goal.completion_percent)}% complete</p>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-muted-foreground">No active goal yet. Set one to track progress.</p>
        )}
      </CardContent>
    </Card>
  );
}

export function CurrentProjectWidget({ project }: { project: Tables<"projects"> | null }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Rocket className="h-4 w-4 text-accent" />
          Current Project
        </CardTitle>
        <Link href="/projects" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">
          All projects <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>
      <CardContent>
        {project ? (
          <div>
            <div className="mb-1 flex items-center justify-between">
              <p className="truncate text-sm font-medium">{project.name}</p>
              <Badge variant="accent">{project.status.replace("_", " ")}</Badge>
            </div>
            <Progress value={project.progress} className="mt-3" indicatorClassName="from-accent to-primary" />
            <p className="mt-1.5 text-xs text-muted-foreground">{Math.round(project.progress)}% complete</p>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-muted-foreground">No active project yet. Start one to see it here.</p>
        )}
      </CardContent>
    </Card>
  );
}
