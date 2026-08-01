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
  revalidatePath("/startup-vault");
}

export async function createStartupIdea(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase.from("startup_ideas").insert({
      user_id: user.id,
      name: String(formData.get("name") || "").trim(),
      problem: String(formData.get("problem") || "").trim() || null,
      solution: String(formData.get("solution") || "").trim() || null,
      target_users: String(formData.get("target_users") || "").trim() || null,
      competitors: String(formData.get("competitors") || "").trim() || null,
      revenue_model: String(formData.get("revenue_model") || "").trim() || null,
      mvp_notes: String(formData.get("mvp_notes") || "").trim() || null,
      roadmap: String(formData.get("roadmap") || "").trim() || null,
      research_notes: String(formData.get("research_notes") || "").trim() || null,
      priority: (String(formData.get("priority") || "medium")) as "low" | "medium" | "high" | "urgent",
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function updateStartupStatus(id: string, status: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("startup_ideas")
    .update({ status: status as "idea" | "planning" | "in_progress" | "on_hold" | "completed" | "archived" })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

export async function deleteStartupIdea(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("startup_ideas").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}
