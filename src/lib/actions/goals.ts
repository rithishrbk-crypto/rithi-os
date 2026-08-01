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
  revalidatePath("/goals");
  revalidatePath("/dashboard");
}

export async function createGoal(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const deadline = String(formData.get("deadline") || "");
    const { error } = await supabase.from("goals").insert({
      user_id: user.id,
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim() || null,
      timeframe: (String(formData.get("timeframe") || "monthly")) as "daily" | "weekly" | "monthly" | "yearly",
      deadline: deadline || null,
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function deleteGoal(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("goals").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

export async function createGoalMilestone(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const goalId = String(formData.get("goal_id") || "");
    const { error } = await supabase.from("goal_milestones").insert({
      user_id: user.id,
      goal_id: goalId,
      title: String(formData.get("title") || "").trim(),
    });
    if (error) return { error: error.message };
    await recalcGoalCompletion(goalId);
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function toggleGoalMilestone(id: string, completed: boolean, goalId: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("goal_milestones").update({ completed }).eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };

  if (completed) {
    await supabase.from("xp_logs").insert({ user_id: user.id, amount: 15, source: "goal", reference_id: id, note: "Goal milestone completed" });
  }
  await recalcGoalCompletion(goalId);
  refresh();
  return { success: true };
}

async function recalcGoalCompletion(goalId: string) {
  const supabase = await createClient();
  const { data: milestones } = await supabase.from("goal_milestones").select("completed").eq("goal_id", goalId);
  if (!milestones || milestones.length === 0) return;
  const percent = Math.round((milestones.filter((m) => m.completed).length / milestones.length) * 100);
  await supabase.from("goals").update({ completion_percent: percent }).eq("id", goalId);
}
