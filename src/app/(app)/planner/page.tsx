import { ListTodo } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PlannerBoard } from "@/components/planner/planner-board";
import { AddTaskDialog } from "@/components/planner/add-task-dialog";
import { PomodoroTimer } from "@/components/planner/pomodoro-timer";
import { DailyReviewForm } from "@/components/planner/daily-review-form";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export default async function PlannerPage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!isSupabaseConfigured) {
    return (
      <ComingSoon
        icon={ListTodo}
        title="Daily Planner"
        description="Connect Supabase to start managing tasks, running Pomodoro sessions, and logging daily reviews."
        phase="Setup required"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ComingSoon icon={ListTodo} title="Daily Planner" description="Sign in to view your planner." phase="Sign in required" />;
  }

  const today = new Date().toISOString().slice(0, 10);

  const [{ data: tasks }, { data: review }] = await Promise.all([
    supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .neq("status", "archived")
      .order("sort_order", { ascending: true }),
    supabase.from("daily_reviews").select("*").eq("user_id", user.id).eq("review_date", today).maybeSingle(),
  ]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
      <div className="lg:col-span-3">
        <div className="mb-4 flex items-center justify-end">
          <AddTaskDialog />
        </div>
        <PlannerBoard initialTasks={tasks ?? []} />
      </div>
      <div className="space-y-4">
        <PomodoroTimer />
        <DailyReviewForm existing={review ?? null} />
      </div>
    </div>
  );
}
