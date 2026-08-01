import { Activity, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { relativeTime } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

export function RecentActivityWidget({ logs }: { logs: Tables<"xp_logs">[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <Activity className="h-4 w-4 text-primary" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {logs.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Your completed tasks and milestones will show up here.
          </p>
        ) : (
          logs.slice(0, 6).map((log) => (
            <div key={log.id} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-white/5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Zap className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{log.note || `${log.source.replace("_", " ")} completed`}</p>
                <p className="text-xs text-muted-foreground">{relativeTime(log.created_at)}</p>
              </div>
              <span className="shrink-0 text-xs font-medium text-success">+{log.amount} XP</span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
