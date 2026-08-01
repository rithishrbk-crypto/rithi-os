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
  revalidatePath("/finance");
  revalidatePath("/dashboard");
  revalidatePath("/analytics");
}

export async function createTransaction(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const occurredOn = String(formData.get("occurred_on") || "");
    const { error } = await supabase.from("finance_transactions").insert({
      user_id: user.id,
      category_id: String(formData.get("category_id") || "") || null,
      type: (String(formData.get("type") || "expense")) as "income" | "expense" | "savings",
      amount: Number(formData.get("amount") || 0),
      description: String(formData.get("description") || "").trim() || null,
      occurred_on: occurredOn || new Date().toISOString().slice(0, 10),
      source: String(formData.get("source") || "").trim() || null,
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function deleteTransaction(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("finance_transactions").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

export async function createCategory(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase.from("finance_categories").insert({
      user_id: user.id,
      name: String(formData.get("name") || "").trim(),
      type: (String(formData.get("type") || "expense")) as "income" | "expense" | "savings",
      color: String(formData.get("color") || "#06B6D4"),
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}
