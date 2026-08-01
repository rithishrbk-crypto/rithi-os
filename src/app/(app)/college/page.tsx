import { GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SubjectsTab } from "@/components/college/subjects-tab";
import { AssignmentsTab } from "@/components/college/assignments-tab";
import { NotesTab } from "@/components/college/notes-tab";
import { AttendanceTab } from "@/components/college/attendance-tab";
import { ExamsTab } from "@/components/college/exams-tab";
import { MarksTab } from "@/components/college/marks-tab";
import { ComingSoon } from "@/components/dashboard/coming-soon";
import type { Tables } from "@/types/database.types";

type AssignmentWithSubject = Tables<"assignments"> & { subjects: Tables<"subjects"> | null };
type NoteWithSubject = Tables<"notes"> & { subjects: Tables<"subjects"> | null };
type ExamWithSubject = Tables<"exam_countdowns"> & { subjects: Tables<"subjects"> | null };
type MarkWithSubject = Tables<"internal_marks"> & { subjects: Tables<"subjects"> | null };

export default async function CollegePage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!isSupabaseConfigured) {
    return (
      <ComingSoon
        icon={GraduationCap}
        title="College Hub"
        description="Connect Supabase to start managing subjects, assignments, notes, attendance, exams, and marks."
        phase="Setup required"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <ComingSoon icon={GraduationCap} title="College Hub" description="Sign in to view your college workspace." phase="Sign in required" />
    );
  }

  const [
    { data: subjects },
    { data: assignments },
    { data: notes },
    { data: attendance },
    { data: exams },
    { data: marks },
  ] = await Promise.all([
    supabase.from("subjects").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase
      .from("assignments")
      .select("*, subjects(*)")
      .eq("user_id", user.id)
      .order("deadline", { ascending: true, nullsFirst: false }),
    supabase.from("notes").select("*, subjects(*)").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("attendance_records").select("*").eq("user_id", user.id),
    supabase.from("exam_countdowns").select("*, subjects(*)").eq("user_id", user.id),
    supabase.from("internal_marks").select("*, subjects(*)").eq("user_id", user.id).order("created_at", { ascending: false }),
  ]);

  return (
    <Tabs defaultValue="assignments">
      <TabsList className="mb-1 flex-wrap">
        <TabsTrigger value="subjects">Subjects</TabsTrigger>
        <TabsTrigger value="assignments">Assignments</TabsTrigger>
        <TabsTrigger value="notes">Notes</TabsTrigger>
        <TabsTrigger value="attendance">Attendance</TabsTrigger>
        <TabsTrigger value="exams">Exams</TabsTrigger>
        <TabsTrigger value="marks">Marks</TabsTrigger>
      </TabsList>

      <TabsContent value="subjects">
        <SubjectsTab subjects={subjects ?? []} />
      </TabsContent>
      <TabsContent value="assignments">
        <AssignmentsTab assignments={(assignments ?? []) as AssignmentWithSubject[]} subjects={subjects ?? []} />
      </TabsContent>
      <TabsContent value="notes">
        <NotesTab notes={(notes ?? []) as NoteWithSubject[]} subjects={subjects ?? []} />
      </TabsContent>
      <TabsContent value="attendance">
        <AttendanceTab subjects={subjects ?? []} records={attendance ?? []} />
      </TabsContent>
      <TabsContent value="exams">
        <ExamsTab exams={(exams ?? []) as ExamWithSubject[]} subjects={subjects ?? []} />
      </TabsContent>
      <TabsContent value="marks">
        <MarksTab marks={(marks ?? []) as MarkWithSubject[]} subjects={subjects ?? []} />
      </TabsContent>
    </Tabs>
  );
}
