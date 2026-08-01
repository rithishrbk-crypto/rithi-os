import { Target } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AddGoalDialog } from "@/components/goals/add-goal-dialog";
import { GoalCard } from "@/components/goals/goal-card";
import { ComingSoon } from "@/components/dashboard/coming-soon";
import type { Tables } from "@/types/database.types";

type Goal = Tables<"goals"> & { goal_milestones: Tables<"goal_milestones">[] };

function GoalGrid({ goals }: { goals: Goal[] }) {
  if (goals.length === 0) {
    return (
      <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
        <Target className="h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">No goals in this timeframe yet.</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {goals.map((g) => (
        <GoalCard key={g.id} goal={g} />
      ))}
    </div>
  );
}

export default async function GoalsPage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!isSupabaseConfigured) {
    return (
      <ComingSoon
        icon={Target}
        title="Goal Tracker"
        description="Connect Supabase to start setting daily, weekly, monthly, and yearly goals."
        phase="Setup required"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ComingSoon icon={Target} title="Goal Tracker" description="Sign in to view your goals." phase="Sign in required" />;
  }

  const { data: goals } = await supabase
    .from("goals")
    .select("*, goal_milestones(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const allGoals = (goals ?? []) as Goal[];
  const byTimeframe = (tf: string) => allGoals.filter((g) => g.timeframe === tf);

  return (
    <Tabs defaultValue="monthly">
      <div className="mb-4 flex items-center justify-between">
        <TabsList>
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
          <TabsTrigger value="yearly">Yearly</TabsTrigger>
        </TabsList>
        <AddGoalDialog />
      </div>

      <TabsContent value="daily">
        <GoalGrid goals={byTimeframe("daily")} />
      </TabsContent>
      <TabsContent value="weekly">
        <GoalGrid goals={byTimeframe("weekly")} />
      </TabsContent>
      <TabsContent value="monthly">
        <GoalGrid goals={byTimeframe("monthly")} />
      </TabsContent>
      <TabsContent value="yearly">
        <GoalGrid goals={byTimeframe("yearly")} />
      </TabsContent>
    </Tabs>
  );
}
