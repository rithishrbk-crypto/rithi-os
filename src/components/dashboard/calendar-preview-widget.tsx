import Link from "next/link";
import { CalendarDays, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

export function CalendarPreviewWidget({ events }: { events: Tables<"calendar_events">[] }) {
  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  const countFor = (day: Date) =>
    events.filter((e) => {
      const eventDate = new Date(e.start_at);
      return (
        eventDate.getFullYear() === day.getFullYear() &&
        eventDate.getMonth() === day.getMonth() &&
        eventDate.getDate() === day.getDate()
      );
    }).length;

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-sm">
          <CalendarDays className="h-4 w-4 text-accent" />
          This Week
        </CardTitle>
        <Link href="/calendar" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">
          Full calendar <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {days.map((day, i) => {
            const count = countFor(day);
            const isToday = i === 0;
            return (
              <div
                key={day.toISOString()}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl border border-border/60 bg-surface/30 py-3",
                  isToday && "border-primary/50 bg-primary/10"
                )}
              >
                <span className="text-[10px] uppercase text-muted-foreground">
                  {day.toLocaleDateString("en-US", { weekday: "short" })}
                </span>
                <span className={cn("text-sm font-semibold", isToday && "text-primary")}>{day.getDate()}</span>
                {count > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-accent/20 px-1 text-[10px] font-medium text-accent">
                    {count}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
