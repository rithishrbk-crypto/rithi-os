import Link from "next/link";
import { CheckCircle2, Circle, ListTodo, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

const priorityVariant = {
  low: "outline",
  medium: "default",
  high: "warning",
  urgent: "danger",
} as const;

export function TodaysTasksWidget({ tasks }: { tasks: Tables<"tasks">[] }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-sm">
          <ListTodo className="h-4 w-4 text-primary" />
          Today&apos;s Tasks
        </CardTitle>
        <Link href="/planner" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">
          Planner <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>
      <CardContent className="space-y-2">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
            <Circle className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No tasks scheduled for today.</p>
          </div>
        ) : (
          tasks.slice(0, 6).map((task) => (
            <div
              key={task.id}
              className="flex items-center gap-3 rounded-xl border border-border/60 bg-surface/30 px-3 py-2.5"
            >
              {task.status === "done" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
              )}
              <span
                className={cn(
                  "flex-1 truncate text-sm",
                  task.status === "done" && "text-muted-foreground line-through"
                )}
              >
                {task.title}
              </span>
              <Badge variant={priorityVariant[task.priority]}>{task.priority}</Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
