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
  revalidatePath("/xp");
  revalidatePath("/dashboard");
}

export async function createChallenge(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const period = String(formData.get("period") || "weekly") as "weekly" | "monthly";
    const startsOn = new Date();
    const endsOn = new Date();
    endsOn.setDate(endsOn.getDate() + (period === "weekly" ? 7 : 30));

    const { error } = await supabase.from("challenges").insert({
      user_id: user.id,
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim() || null,
      period,
      target_count: Number(formData.get("target_count") || 1),
      xp_reward: Number(formData.get("xp_reward") || 50),
      starts_on: startsOn.toISOString().slice(0, 10),
      ends_on: endsOn.toISOString().slice(0, 10),
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function incrementChallenge(id: string) {
  const { supabase, user } = await requireUser();
  const { data: challenge, error: fetchError } = await supabase
    .from("challenges")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();
  if (fetchError || !challenge) return { error: fetchError?.message || "Challenge not found." };

  const newProgress = Math.min(challenge.progress_count + 1, challenge.target_count);
  const justCompleted = !challenge.completed && newProgress >= challenge.target_count;

  const { error } = await supabase
    .from("challenges")
    .update({ progress_count: newProgress, completed: justCompleted || challenge.completed })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };

  if (justCompleted) {
    await supabase.from("xp_logs").insert({
      user_id: user.id,
      amount: challenge.xp_reward,
      source: "manual",
      reference_id: id,
      note: `Challenge completed: ${challenge.title}`,
    });
  }
  refresh();
  return { success: true, justCompleted };
}
