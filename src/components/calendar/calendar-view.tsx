"use client";

import { useMemo, useState } from "react";
import { Calendar, dateFnsLocalizer, type View } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import "react-big-calendar/lib/css/react-big-calendar.css";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { deleteCalendarEvent } from "@/lib/actions/calendar";
import { formatDate } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

const locales = { "en-US": enUS };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales,
});

interface CalEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: Tables<"calendar_events">;
}

export function CalendarView({ events }: { events: Tables<"calendar_events">[] }) {
  const [view, setView] = useState<View>("month");
  const [selected, setSelected] = useState<Tables<"calendar_events"> | null>(null);

  const calEvents: CalEvent[] = useMemo(
    () =>
      events.map((e) => ({
        id: e.id,
        title: e.title,
        start: new Date(e.start_at),
        end: e.end_at ? new Date(e.end_at) : new Date(new Date(e.start_at).getTime() + 60 * 60 * 1000),
        resource: e,
      })),
    [events]
  );

  async function handleDelete(id: string) {
    const res = await deleteCalendarEvent(id);
    if (res?.error) toast.error(res.error);
    else {
      toast.success("Event removed");
      setSelected(null);
    }
  }

  return (
    <>
      <div className="glass rithi-calendar rounded-2xl p-4">
        <Calendar
          localizer={localizer}
          events={calEvents}
          startAccessor="start"
          endAccessor="end"
          view={view}
          onView={setView}
          views={["month", "week", "day", "agenda"]}
          style={{ height: 650 }}
          eventPropGetter={(event: CalEvent) => ({
            style: {
              backgroundColor: event.resource.color ?? "#7C3AED",
              border: "none",
              borderRadius: "8px",
            },
          })}
          onSelectEvent={(event: CalEvent) => setSelected(event.resource)}
        />
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.title}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3">
              <Badge>{selected.event_type.replace("_", " ")}</Badge>
              <p className="text-sm text-muted-foreground">
                {formatDate(selected.start_at, { hour: "numeric", minute: "2-digit" })}
                {selected.end_at && ` – ${formatDate(selected.end_at, { hour: "numeric", minute: "2-digit" })}`}
              </p>
              {selected.location && <p className="text-sm text-muted-foreground">📍 {selected.location}</p>}
              {selected.description && <p className="text-sm">{selected.description}</p>}
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Close</Button>
            </DialogClose>
            {selected && !selected.id.startsWith("assignment-") && !selected.id.startsWith("exam-") && (
              <Button variant="destructive" onClick={() => handleDelete(selected.id)}>
                <Trash2 /> Delete
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
