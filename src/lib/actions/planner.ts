"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { TaskStatus } from "@/types/database.types";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");
  return { supabase, user };
}

function refresh() {
  revalidatePath("/planner");
  revalidatePath("/dashboard");
  revalidatePath("/focus");
}

export async function createTask(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const scheduledDate = String(formData.get("scheduled_date") || "");
    const { error } = await supabase.from("tasks").insert({
      user_id: user.id,
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim() || null,
      category: (String(formData.get("category") || "personal")) as
        | "college"
        | "project"
        | "freelance"
        | "startup"
        | "personal"
        | "health"
        | "other",
      priority: (String(formData.get("priority") || "medium")) as "low" | "medium" | "high" | "urgent",
      scheduled_date: scheduledDate || new Date().toISOString().slice(0, 10),
      duration_minutes: formData.get("duration_minutes") ? Number(formData.get("duration_minutes")) : null,
      recurrence: (String(formData.get("recurrence") || "none")) as "none" | "daily" | "weekdays" | "weekly" | "monthly",
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function updateTaskStatus(id: string, status: TaskStatus) {
  const { supabase, user } = await requireUser();
  const payload: { status: TaskStatus; completed_at?: string | null } = { status };
  payload.completed_at = status === "done" ? new Date().toISOString() : null;

  const { data: task, error } = await supabase
    .from("tasks")
    .update(payload)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("xp_value, status")
    .single();

  if (error) return { error: error.message };

  if (status === "done" && task) {
    await supabase.from("xp_logs").insert({
      user_id: user.id,
      amount: task.xp_value ?? 10,
      source: "task",
      reference_id: id,
      note: "Task completed",
    });
  }
  refresh();
  return { success: true };
}

export async function deleteTask(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("tasks").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

export async function reorderTasks(updates: { id: string; sort_order: number; status: TaskStatus }[]) {
  const { supabase, user } = await requireUser();
  await Promise.all(
    updates.map((u) =>
      supabase.from("tasks").update({ sort_order: u.sort_order, status: u.status }).eq("id", u.id).eq("user_id", user.id)
    )
  );
  refresh();
  return { success: true };
}

export async function logPomodoroSession(taskId: string | null, focusMinutes: number) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("pomodoro_sessions").insert({
    user_id: user.id,
    task_id: taskId,
    focus_minutes: focusMinutes,
    ended_at: new Date().toISOString(),
    completed: true,
  });
  if (error) return { error: error.message };

  await supabase.from("xp_logs").insert({
    user_id: user.id,
    amount: 20,
    source: "pomodoro",
    note: `${focusMinutes}-minute focus session`,
  });

  refresh();
  return { success: true };
}

export async function saveDailyReview(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const today = new Date().toISOString().slice(0, 10);
    const { error } = await supabase.from("daily_reviews").upsert(
      {
        user_id: user.id,
        review_date: today,
        wins: String(formData.get("wins") || "").trim() || null,
        challenges: String(formData.get("challenges") || "").trim() || null,
        tomorrow_focus: String(formData.get("tomorrow_focus") || "").trim() || null,
        mood_rating: formData.get("mood_rating") ? Number(formData.get("mood_rating")) : null,
      },
      { onConflict: "user_id,review_date" }
    );
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}
