import Link from "next/link";
import { Trophy, Flame, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { levelFromXp } from "@/lib/utils";

export function XpWidget({ xpTotal, streak }: { xpTotal: number; streak: number }) {
  const { level, currentXp, neededXp, progress } = levelFromXp(xpTotal);

  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Trophy className="h-4 w-4 text-warning" />
          XP &amp; Level
        </CardTitle>
        <Link href="/xp" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">
          Details <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xl font-semibold">Level {level}</p>
            <p className="text-xs text-muted-foreground">
              {currentXp} / {neededXp} XP
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-warning/15 px-2.5 py-1 text-xs font-medium text-warning">
            <Flame className="h-3.5 w-3.5" />
            {streak} day streak
          </div>
        </div>
        <Progress value={progress} className="mt-4" />
      </CardContent>
    </Card>
  );
}
