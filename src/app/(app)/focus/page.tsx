import { Timer, Circle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PomodoroTimer } from "@/components/planner/pomodoro-timer";
import { ComingSoon } from "@/components/dashboard/coming-soon";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function FocusModePage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!isSupabaseConfigured) {
    return (
      <ComingSoon
        icon={Timer}
        title="Focus Mode"
        description="Connect Supabase to enter a distraction-free focus session with your current task and a Pomodoro timer."
        phase="Setup required"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ComingSoon icon={Timer} title="Focus Mode" description="Sign in to start a focus session." phase="Sign in required" />;
  }

  const { data: currentTask } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "in_progress")
    .order("sort_order", { ascending: true })
    .limit(1)
    .maybeSingle();

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-8">
      <Card className="w-full">
        <CardContent className="flex items-center gap-3 p-5">
          <Circle className="h-4 w-4 shrink-0 text-warning" />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Current focus</p>
            <p className="truncate text-sm font-medium">{currentTask?.title ?? "No active task — pick one from your Planner"}</p>
          </div>
          {currentTask && <Badge variant="warning">{currentTask.priority}</Badge>}
        </CardContent>
      </Card>
      <PomodoroTimer taskId={currentTask?.id ?? null} />
    </div>
  );
}
