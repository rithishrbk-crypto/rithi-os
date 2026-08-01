import { BarChart3 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AnalyticsCharts } from "@/components/analytics/analytics-charts";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export default async function AnalyticsPage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!isSupabaseConfigured) {
    return (
      <ComingSoon
        icon={BarChart3}
        title="Analytics"
        description="Connect Supabase to see trends across study hours, coding hours, tasks, income, XP, and productivity."
        phase="Setup required"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ComingSoon icon={BarChart3} title="Analytics" description="Sign in to view your analytics." phase="Sign in required" />;
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [{ data: xpLogs }, { data: tasks }, { data: dailyReviews }] = await Promise.all([
    supabase.from("xp_logs").select("*").eq("user_id", user.id).gte("created_at", thirtyDaysAgo.toISOString()),
    supabase.from("tasks").select("*").eq("user_id", user.id).gte("created_at", thirtyDaysAgo.toISOString()),
    supabase.from("daily_reviews").select("*").eq("user_id", user.id).gte("review_date", thirtyDaysAgo.toISOString().slice(0, 10)),
  ]);

  return <AnalyticsCharts xpLogs={xpLogs ?? []} tasks={tasks ?? []} dailyReviews={dailyReviews ?? []} />;
}
