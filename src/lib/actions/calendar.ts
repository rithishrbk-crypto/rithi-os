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

export async function createCalendarEvent(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const startAt = String(formData.get("start_at") || "");
    const endAt = String(formData.get("end_at") || "");

    const { error } = await supabase.from("calendar_events").insert({
      user_id: user.id,
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim() || null,
      event_type: (String(formData.get("event_type") || "personal")) as
        | "assignment"
        | "meeting"
        | "hackathon"
        | "project_deadline"
        | "goal"
        | "personal"
        | "exam",
      start_at: new Date(startAt).toISOString(),
      end_at: endAt ? new Date(endAt).toISOString() : null,
      location: String(formData.get("location") || "").trim() || null,
      color: String(formData.get("color") || "#7C3AED"),
    });
    if (error) return { error: error.message };
    revalidatePath("/calendar");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function deleteCalendarEvent(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("calendar_events").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  return { success: true };
}
