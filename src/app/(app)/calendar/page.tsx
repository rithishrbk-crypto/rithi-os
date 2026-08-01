import { CalendarDays } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CalendarView } from "@/components/calendar/calendar-view";
import { AddEventDialog } from "@/components/calendar/add-event-dialog";
import { ComingSoon } from "@/components/dashboard/coming-soon";
import type { Tables } from "@/types/database.types";

export default async function CalendarPage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!isSupabaseConfigured) {
    return (
      <ComingSoon
        icon={CalendarDays}
        title="Calendar"
        description="Connect Supabase to see assignments, meetings, hackathons, deadlines, and goals in one timeline."
        phase="Setup required"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ComingSoon icon={CalendarDays} title="Calendar" description="Sign in to view your calendar." phase="Sign in required" />;
  }

  const [{ data: events }, { data: assignments }, { data: exams }] = await Promise.all([
    supabase.from("calendar_events").select("*").eq("user_id", user.id),
    supabase.from("assignments").select("*").eq("user_id", user.id).not("deadline", "is", null),
    supabase.from("exam_countdowns").select("*").eq("user_id", user.id),
  ]);

  // Merge College Hub deadlines into the calendar as read-only synthetic events
  const assignmentEvents: Tables<"calendar_events">[] = (assignments ?? []).map((a) => ({
    id: `assignment-${a.id}`,
    user_id: user.id,
    title: `📄 ${a.title}`,
    description: a.description,
    event_type: "assignment",
    start_at: a.deadline as string,
    end_at: null,
    all_day: false,
    location: null,
    color: "#EF4444",
    linked_assignment_id: a.id,
    linked_project_id: null,
    linked_goal_id: null,
    linked_meeting_id: null,
    created_at: a.created_at,
    updated_at: a.updated_at,
  }));

  const examEvents: Tables<"calendar_events">[] = (exams ?? []).map((ex) => ({
    id: `exam-${ex.id}`,
    user_id: user.id,
    title: `📝 ${ex.title}`,
    description: ex.syllabus_notes,
    event_type: "exam",
    start_at: ex.exam_date,
    end_at: null,
    all_day: false,
    location: ex.location,
    color: "#F59E0B",
    linked_assignment_id: null,
    linked_project_id: null,
    linked_goal_id: null,
    linked_meeting_id: null,
    created_at: ex.created_at,
    updated_at: ex.created_at,
  }));

  const allEvents = [...(events ?? []), ...assignmentEvents, ...examEvents];

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <AddEventDialog />
      </div>
      <CalendarView events={allEvents} />
    </div>
  );
}
