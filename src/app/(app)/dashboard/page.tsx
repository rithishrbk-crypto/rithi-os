import { CheckCircle2, Flame, IndianRupee, BookOpen, Code2 } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { GreetingWidget } from "@/components/dashboard/greeting-widget";
import { WeatherWidget } from "@/components/dashboard/weather-widget";
import { StatCard } from "@/components/dashboard/stat-card";
import { TodaysTasksWidget } from "@/components/dashboard/todays-tasks-widget";
import { UpcomingDeadlinesWidget } from "@/components/dashboard/upcoming-deadlines-widget";
import { XpWidget } from "@/components/dashboard/xp-widget";
import { CurrentGoalWidget, CurrentProjectWidget } from "@/components/dashboard/current-focus-widgets";
import { QuickActionsWidget } from "@/components/dashboard/quick-actions-widget";
import { RecentActivityWidget } from "@/components/dashboard/recent-activity-widget";
import { CalendarPreviewWidget } from "@/components/dashboard/calendar-preview-widget";
import { formatCurrency } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

export default async function DashboardPage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  let profile: Tables<"profiles"> | null = null;
  let todaysTasks: Tables<"tasks">[] = [];
  let upcomingEvents: Tables<"calendar_events">[] = [];
  let currentGoal: Tables<"goals"> | null = null;
  let currentProject: Tables<"projects"> | null = null;
  let xpLogs: Tables<"xp_logs">[] = [];
  let monthlyIncome = 0;

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const today = new Date();
      const todayStr = today.toISOString().slice(0, 10);
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0, 10);

      const [
        { data: profileData },
        { data: tasksData },
        { data: eventsData },
        { data: goalData },
        { data: projectData },
        { data: logsData },
        { data: incomeData },
      ] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase
          .from("tasks")
          .select("*")
          .eq("user_id", user.id)
          .eq("scheduled_date", todayStr)
          .order("sort_order", { ascending: true }),
        supabase
          .from("calendar_events")
          .select("*")
          .eq("user_id", user.id)
          .gte("start_at", today.toISOString())
          .order("start_at", { ascending: true })
          .limit(10),
        supabase
          .from("goals")
          .select("*")
          .eq("user_id", user.id)
          .lt("completion_percent", 100)
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("projects")
          .select("*")
          .eq("user_id", user.id)
          .eq("status", "in_progress")
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase.from("xp_logs").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(8),
        supabase
          .from("finance_transactions")
          .select("amount")
          .eq("user_id", user.id)
          .eq("type", "income")
          .gte("occurred_on", monthStart),
      ]);

      profile = profileData ?? null;
      todaysTasks = tasksData ?? [];
      upcomingEvents = eventsData ?? [];
      currentGoal = goalData ?? null;
      currentProject = projectData ?? null;
      xpLogs = logsData ?? [];
      monthlyIncome = (incomeData ?? []).reduce((sum, row) => sum + Number(row.amount), 0);
    }
  }

  const completedToday = todaysTasks.filter((t) => t.status === "done").length;
  const studyMinutes = todaysTasks
    .filter((t) => t.category === "college")
    .reduce((sum, t) => sum + (t.duration_minutes || 0), 0);
  const codingMinutes = todaysTasks
    .filter((t) => t.category === "project")
    .reduce((sum, t) => sum + (t.duration_minutes || 0), 0);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <div className="lg:col-span-3">
          <GreetingWidget name={profile?.full_name?.split(" ")[0] || "there"} />
        </div>
        <WeatherWidget />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Tasks Completed" value={`${completedToday}/${todaysTasks.length}`} icon={CheckCircle2} accent="success" hint="Today" />
        <StatCard label="Study Time" value={`${(studyMinutes / 60).toFixed(1)}h`} icon={BookOpen} accent="primary" hint="Today" />
        <StatCard label="Coding Time" value={`${(codingMinutes / 60).toFixed(1)}h`} icon={Code2} accent="accent" hint="Today" />
        <StatCard label="Income (MTD)" value={formatCurrency(monthlyIncome)} icon={IndianRupee} accent="warning" hint="This month" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <TodaysTasksWidget tasks={todaysTasks} />
          <QuickActionsWidget />
          <CalendarPreviewWidget events={upcomingEvents} />
        </div>
        <div className="space-y-4">
          <XpWidget xpTotal={profile?.xp_total ?? 0} streak={profile?.streak_count ?? 0} />
          <CurrentGoalWidget goal={currentGoal} />
          <CurrentProjectWidget project={currentProject} />
          <UpcomingDeadlinesWidget events={upcomingEvents} />
        </div>
      </div>

      <RecentActivityWidget logs={xpLogs} />

      {(profile?.streak_count ?? 0) > 0 && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Flame className="h-3.5 w-3.5 text-warning" />
          You&apos;re on a {profile?.streak_count}-day streak. Keep it going.
        </div>
      )}
    </div>
  );
}
