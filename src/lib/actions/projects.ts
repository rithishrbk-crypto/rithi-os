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

function refresh(id?: string) {
  revalidatePath("/projects");
  revalidatePath("/dashboard");
  if (id) revalidatePath(`/projects/${id}`);
}

// ---------- Projects ----------

export async function createProject(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const techStack = String(formData.get("tech_stack") || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const deadline = String(formData.get("deadline") || "");

    const { data, error } = await supabase
      .from("projects")
      .insert({
        user_id: user.id,
        name: String(formData.get("name") || "").trim(),
        description: String(formData.get("description") || "").trim() || null,
        tech_stack: techStack,
        status: (String(formData.get("status") || "planning")) as
          | "idea"
          | "planning"
          | "in_progress"
          | "on_hold"
          | "completed"
          | "archived",
        priority: (String(formData.get("priority") || "medium")) as "low" | "medium" | "high" | "urgent",
        deadline: deadline ? new Date(deadline).toISOString() : null,
        github_url: String(formData.get("github_url") || "").trim() || null,
        live_url: String(formData.get("live_url") || "").trim() || null,
      })
      .select("id")
      .single();

    if (error) return { error: error.message };

    // Seed default kanban columns
    await supabase.from("project_kanban_columns").insert([
      { project_id: data.id, user_id: user.id, name: "Backlog", sort_order: 0 },
      { project_id: data.id, user_id: user.id, name: "In Progress", sort_order: 1 },
      { project_id: data.id, user_id: user.id, name: "Done", sort_order: 2 },
    ]);

    refresh();
    return { success: true, id: data.id };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function updateProjectProgress(id: string, progress: number) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("projects").update({ progress }).eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh(id);
  return { success: true };
}

export async function updateProjectStatus(id: string, status: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("projects")
    .update({ status: status as "idea" | "planning" | "in_progress" | "on_hold" | "completed" | "archived" })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh(id);
  return { success: true };
}

export async function deleteProject(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("projects").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh();
  return { success: true };
}

// ---------- Kanban cards ----------

export async function createKanbanCard(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const projectId = String(formData.get("project_id") || "");
    const { error } = await supabase.from("project_kanban_cards").insert({
      user_id: user.id,
      project_id: projectId,
      column_id: String(formData.get("column_id") || ""),
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim() || null,
      priority: (String(formData.get("priority") || "medium")) as "low" | "medium" | "high" | "urgent",
    });
    if (error) return { error: error.message };
    refresh(projectId);
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function moveKanbanCard(cardId: string, columnId: string, projectId: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("project_kanban_cards")
    .update({ column_id: columnId })
    .eq("id", cardId)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh(projectId);
  return { success: true };
}

export async function deleteKanbanCard(cardId: string, projectId: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("project_kanban_cards").delete().eq("id", cardId).eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh(projectId);
  return { success: true };
}

// ---------- Milestones ----------

export async function createMilestone(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const projectId = String(formData.get("project_id") || "");
    const dueDate = String(formData.get("due_date") || "");
    const { error } = await supabase.from("project_milestones").insert({
      user_id: user.id,
      project_id: projectId,
      title: String(formData.get("title") || "").trim(),
      due_date: dueDate || null,
    });
    if (error) return { error: error.message };
    refresh(projectId);
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function toggleMilestone(id: string, completed: boolean, projectId: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("project_milestones")
    .update({ completed })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };

  if (completed) {
    await supabase.from("xp_logs").insert({
      user_id: user.id,
      amount: 25,
      source: "project_milestone",
      reference_id: id,
      note: "Milestone completed",
    });
  }
  refresh(projectId);
  return { success: true };
}

// ---------- Bugs ----------

export async function createBug(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const projectId = String(formData.get("project_id") || "");
    const { error } = await supabase.from("project_bugs").insert({
      user_id: user.id,
      project_id: projectId,
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim() || null,
      severity: (String(formData.get("severity") || "medium")) as "low" | "medium" | "high" | "urgent",
    });
    if (error) return { error: error.message };
    refresh(projectId);
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function toggleBugStatus(id: string, status: string, projectId: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("project_bugs")
    .update({ status: status as "todo" | "in_progress" | "done" | "archived" })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  refresh(projectId);
  return { success: true };
}

// ---------- Notes & Ideas ----------

export async function createProjectNote(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const projectId = String(formData.get("project_id") || "");
    const { error } = await supabase.from("project_notes").insert({
      user_id: user.id,
      project_id: projectId,
      content: String(formData.get("content") || "").trim(),
    });
    if (error) return { error: error.message };
    refresh(projectId);
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

export async function createProjectIdea(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const projectId = String(formData.get("project_id") || "");
    const { error } = await supabase.from("project_ideas").insert({
      user_id: user.id,
      project_id: projectId,
      content: String(formData.get("content") || "").trim(),
    });
    if (error) return { error: error.message };
    refresh(projectId);
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}

// ---------- Versions ----------

export async function createVersion(formData: FormData) {
  try {
    const { supabase, user } = await requireUser();
    const projectId = String(formData.get("project_id") || "");
    const { error } = await supabase.from("project_versions").insert({
      user_id: user.id,
      project_id: projectId,
      version_label: String(formData.get("version_label") || "").trim(),
      changelog: String(formData.get("changelog") || "").trim() || null,
    });
    if (error) return { error: error.message };
    refresh(projectId);
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
}
