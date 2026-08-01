"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");
  return { supabase, user };
}

function refresh() {
  revalidatePath("/college");
  revalidatePath("/dashboard");
}

// ---------- Subjects ----------

export async function createSubject(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase.from("subjects").insert({
      user_id: user.id,
      name: String(formData.get("name") || "").trim(),
      code: String(formData.get("code") || "").trim() || null,
      instructor: String(formData.get("instructor") || "").trim() || null,
      credits: formData.get("credits") ? Number(formData.get("credits")) : null,
      semester: String(formData.get("semester") || "").trim() || null,
      color: String(formData.get("color") || "#7C3AED"),
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function deleteSubject(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("subjects").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

// ---------- Assignments ----------

export async function createAssignment(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const deadline = String(formData.get("deadline") || "");
    const { error } = await supabase.from("assignments").insert({
      user_id: user.id,
      subject_id: String(formData.get("subject_id") || "") || null,
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim() || null,
      priority: (String(formData.get("priority") || "medium")) as "low" | "medium" | "high" | "urgent",
      deadline: deadline ? new Date(deadline).toISOString() : null,
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function updateAssignmentStatus(id: string, status: "todo" | "in_progress" | "done" | "archived") {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("assignments").update({ status }).eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };

  if (status === "done") {
    await supabase.from("xp_logs").insert({
      user_id: user.id,
      amount: 15,
      source: "assignment",
      reference_id: id,
      note: "Assignment completed",
    });
  }
  refresh();
  return { success: true };
}

export async function deleteAssignment(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("assignments").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

// ---------- Notes ----------

export async function createNote(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase.from("notes").insert({
      user_id: user.id,
      subject_id: String(formData.get("subject_id") || "") || null,
      title: String(formData.get("title") || "").trim(),
      content: String(formData.get("content") || "").trim() || null,
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function togglePinNote(id: string, pinned: boolean) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("notes").update({ pinned }).eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

export async function deleteNote(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("notes").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

// ---------- Attendance ----------

export async function markAttendance(subjectId: string, attended: boolean) {
  const { supabase, user } = await requireUser();
  const today = new Date().toISOString().slice(0, 10);
  const { error } = await supabase
    .from("attendance_records")
    .upsert(
      { user_id: user.id, subject_id: subjectId, class_date: today, attended },
      { onConflict: "subject_id,class_date" }
    );
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

// ---------- Exam countdowns ----------

export async function createExamCountdown(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const examDate = String(formData.get("exam_date") || "");
    const { error } = await supabase.from("exam_countdowns").insert({
      user_id: user.id,
      subject_id: String(formData.get("subject_id") || "") || null,
      title: String(formData.get("title") || "").trim(),
      exam_date: new Date(examDate).toISOString(),
      location: String(formData.get("location") || "").trim() || null,
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function deleteExamCountdown(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("exam_countdowns").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

// ---------- Internal marks ----------

export async function createInternalMark(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase.from("internal_marks").insert({
      user_id: user.id,
      subject_id: String(formData.get("subject_id") || ""),
      assessment_name: String(formData.get("assessment_name") || "").trim(),
      marks_obtained: Number(formData.get("marks_obtained") || 0),
      marks_total: Number(formData.get("marks_total") || 0),
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}
