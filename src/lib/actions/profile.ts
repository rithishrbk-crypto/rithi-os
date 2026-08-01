"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated." };
  }

  const fullName = String(formData.get("fullName") || "").trim();
  const headline = String(formData.get("headline") || "").trim();
  const timezone = String(formData.get("timezone") || "Asia/Kolkata");

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName || null, headline: headline || null, timezone })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  return { success: true };
}
