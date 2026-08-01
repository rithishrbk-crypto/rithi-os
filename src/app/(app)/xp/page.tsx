import { Trophy, Flame, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AchievementsGrid } from "@/components/xp/achievements-grid";
import { ChallengesPanel } from "@/components/xp/challenges-panel";
import { ComingSoon } from "@/components/dashboard/coming-soon";
import { levelFromXp } from "@/lib/utils";

export default async function XpPage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!isSupabaseConfigured) {
    return (
      <ComingSoon
        icon={Trophy}
        title="XP & Achievements"
        description="Connect Supabase to start earning XP, unlocking achievements, and tracking streaks and challenges."
        phase="Setup required"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ComingSoon icon={Trophy} title="XP & Achievements" description="Sign in to view your progress." phase="Sign in required" />;
  }

  const [{ data: profile }, { data: achievements }, { data: userAchievements }, { data: challenges }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("achievements").select("*").order("xp_reward", { ascending: true }),
    supabase.from("user_achievements").select("*").eq("user_id", user.id),
    supabase.from("challenges").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
  ]);

  const xpTotal = profile?.xp_total ?? 0;
  const { level, currentXp, neededXp, progress } = levelFromXp(xpTotal);
  const unlockedIds = new Set((userAchievements ?? []).map((u) => u.achievement_id));
  const unlockedAt = new Map((userAchievements ?? []).map((u) => [u.achievement_id, u.unlocked_at]));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="glow-primary bg-gradient-to-br from-primary/15 to-transparent">
          <CardContent className="p-5">
            <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Star className="h-3.5 w-3.5 text-primary" /> Level
            </div>
            <p className="text-3xl font-semibold">Level {level}</p>
            <p className="mb-2 text-xs text-muted-foreground">
              {currentXp} / {neededXp} XP to next level
            </p>
            <Progress value={progress} />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Flame className="h-3.5 w-3.5 text-warning" /> Current Streak
            </div>
            <p className="text-3xl font-semibold">{profile?.streak_count ?? 0} days</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Trophy className="h-3.5 w-3.5 text-accent" /> Total XP
            </div>
            <p className="text-3xl font-semibold">{xpTotal.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Achievements</h2>
        <AchievementsGrid achievements={achievements ?? []} unlockedIds={unlockedIds} unlockedAt={unlockedAt} />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Challenges</h2>
        <ChallengesPanel challenges={challenges ?? []} />
      </div>
    </div>
  );
}
