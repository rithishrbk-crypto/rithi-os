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
  revalidatePath("/freelance");
  revalidatePath("/dashboard");
}

// ---------- Clients ----------

export async function createClientRecord(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase.from("clients").insert({
      user_id: user.id,
      name: String(formData.get("name") || "").trim(),
      company: String(formData.get("company") || "").trim() || null,
      email: String(formData.get("email") || "").trim() || null,
      phone: String(formData.get("phone") || "").trim() || null,
      notes: String(formData.get("notes") || "").trim() || null,
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function deleteClientRecord(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("clients").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

// ---------- Leads ----------

export async function createLead(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase.from("leads").insert({
      user_id: user.id,
      client_id: String(formData.get("client_id") || "") || null,
      title: String(formData.get("title") || "").trim(),
      source: String(formData.get("source") || "").trim() || null,
      estimated_value: formData.get("estimated_value") ? Number(formData.get("estimated_value")) : null,
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function updateLeadStage(id: string, stage: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("leads")
    .update({ stage: stage as "new" | "contacted" | "proposal_sent" | "negotiating" | "won" | "lost" })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

export async function deleteLead(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("leads").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

// ---------- Meetings ----------

export async function createMeeting(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const scheduledAt = String(formData.get("scheduled_at") || "");
    const { error } = await supabase.from("meetings").insert({
      user_id: user.id,
      client_id: String(formData.get("client_id") || "") || null,
      title: String(formData.get("title") || "").trim(),
      scheduled_at: new Date(scheduledAt).toISOString(),
      location: String(formData.get("location") || "").trim() || null,
      notes: String(formData.get("notes") || "").trim() || null,
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function deleteMeeting(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("meetings").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

// ---------- Proposals ----------

export async function createProposal(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase.from("proposals").insert({
      user_id: user.id,
      client_id: String(formData.get("client_id") || "") || null,
      title: String(formData.get("title") || "").trim(),
      amount: formData.get("amount") ? Number(formData.get("amount")) : null,
      status: "draft",
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function updateProposalStatus(id: string, status: string) {
  const { supabase, user } = await requireUser();
  const payload: { status: "draft" | "sent" | "viewed" | "accepted" | "rejected"; sent_at?: string } = {
    status: status as "draft" | "sent" | "viewed" | "accepted" | "rejected",
  };
  if (status === "sent") payload.sent_at = new Date().toISOString();
  const { error } = await supabase.from("proposals").update(payload).eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

// ---------- Payments ----------

export async function createPayment(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const dueDate = String(formData.get("due_date") || "");
    const { error } = await supabase.from("payments").insert({
      user_id: user.id,
      client_id: String(formData.get("client_id") || "") || null,
      amount: Number(formData.get("amount") || 0),
      due_date: dueDate || null,
      status: "pending",
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function markPaymentPaid(id: string) {
  const { supabase, user } = await requireUser();
  const { data: payment, error } = await supabase
    .from("payments")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("amount, client_id")
    .single();
  if (error) return { error: error.message };

  if (payment) {
    await supabase.from("finance_transactions").insert({
      user_id: user.id,
      type: "income",
      amount: payment.amount,
      description: "Freelance payment received",
      source: "freelance",
    });
  }
  refresh();
  return { success: true };
}

// ---------- Follow-ups ----------

export async function createFollowUp(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const dueDate = String(formData.get("due_date") || "");
    const { error } = await supabase.from("follow_ups").insert({
      user_id: user.id,
      client_id: String(formData.get("client_id") || "") || null,
      note: String(formData.get("note") || "").trim(),
      due_date: dueDate || null,
    });
    if (error) return { error: error.message };
    refresh();
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function toggleFollowUp(id: string, completed: boolean) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("follow_ups").update({ completed }).eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}
