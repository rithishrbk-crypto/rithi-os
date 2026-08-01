import * as Icons from "lucide-react";
import { Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatDate } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

export function AchievementsGrid({
  achievements,
  unlockedIds,
  unlockedAt,
}: {
  achievements: Tables<"achievements">[];
  unlockedIds: Set<string>;
  unlockedAt: Map<string, string>;
}) {
  if (achievements.length === 0) {
    return (
      <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
        <Award className="h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">No achievements catalog found. Run the seed migration.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {achievements.map((a) => {
        const unlocked = unlockedIds.has(a.id);
        const IconComp = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[a.icon ?? "Award"] ?? Award;
        return (
          <Card key={a.id} className={cn("transition-opacity", !unlocked && "opacity-50 grayscale")}>
            <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br",
                  unlocked ? "from-warning/30 to-warning/10 text-warning" : "from-muted/40 to-muted/10 text-muted-foreground"
                )}
              >
                <IconComp className="h-6 w-6" />
              </div>
              <p className="text-xs font-medium">{a.name}</p>
              <p className="text-[10px] text-muted-foreground">{a.description}</p>
              {unlocked && unlockedAt.has(a.id) && (
                <p className="text-[10px] text-success">{formatDate(unlockedAt.get(a.id)!)}</p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
