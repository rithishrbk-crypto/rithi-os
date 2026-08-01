import Link from "next/link";
import { CalendarClock, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, relativeTime } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

const typeVariant = {
  assignment: "default",
  meeting: "accent",
  hackathon: "warning",
  project_deadline: "danger",
  goal: "success",
  personal: "outline",
  exam: "danger",
} as const;

export function UpcomingDeadlinesWidget({ events }: { events: Tables<"calendar_events">[] }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-sm">
          <CalendarClock className="h-4 w-4 text-danger" />
          Upcoming Deadlines
        </CardTitle>
        <Link href="/calendar" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">
          Calendar <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>
      <CardContent className="space-y-2">
        {events.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
            <CalendarClock className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">Nothing on the horizon. Enjoy the calm.</p>
          </div>
        ) : (
          events.slice(0, 5).map((event) => (
            <div key={event.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-surface/30 px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{event.title}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(event.start_at)} · {relativeTime(event.start_at)}
                </p>
              </div>
              <Badge variant={typeVariant[event.event_type]} className="shrink-0">
                {event.event_type.replace("_", " ")}
              </Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
