import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OverviewPanel } from "@/components/projects/overview-panel";
import { ProjectKanban } from "@/components/projects/project-kanban";
import { MilestonesPanel } from "@/components/projects/milestones-panel";
import { BugsPanel } from "@/components/projects/bugs-panel";
import { NotesIdeasPanel } from "@/components/projects/notes-ideas-panel";
import { VersionsPanel } from "@/components/projects/versions-panel";

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) notFound();

  const { data: project } = await supabase.from("projects").select("*").eq("id", id).eq("user_id", user.id).single();
  if (!project) notFound();

  const [
    { data: columns },
    { data: cards },
    { data: milestones },
    { data: bugs },
    { data: notes },
    { data: ideas },
    { data: versions },
  ] = await Promise.all([
    supabase.from("project_kanban_columns").select("*").eq("project_id", id).order("sort_order", { ascending: true }),
    supabase.from("project_kanban_cards").select("*").eq("project_id", id).order("sort_order", { ascending: true }),
    supabase.from("project_milestones").select("*").eq("project_id", id).order("sort_order", { ascending: true }),
    supabase.from("project_bugs").select("*").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("project_notes").select("*").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("project_ideas").select("*").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("project_versions").select("*").eq("project_id", id).order("released_at", { ascending: false }),
  ]);

  return (
    <div>
      <Link href="/projects" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ChevronLeft className="h-4 w-4" /> All projects
      </Link>
      <h1 className="mb-5 text-xl font-semibold">{project.name}</h1>

      <Tabs defaultValue="overview">
        <TabsList className="mb-1 flex-wrap">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="kanban">Kanban</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="bugs">Bugs</TabsTrigger>
          <TabsTrigger value="notes">Notes &amp; Ideas</TabsTrigger>
          <TabsTrigger value="versions">Versions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <OverviewPanel project={project} />
        </TabsContent>
        <TabsContent value="kanban">
          <ProjectKanban projectId={id} columns={columns ?? []} initialCards={cards ?? []} />
        </TabsContent>
        <TabsContent value="milestones">
          <MilestonesPanel projectId={id} milestones={milestones ?? []} />
        </TabsContent>
        <TabsContent value="bugs">
          <BugsPanel projectId={id} bugs={bugs ?? []} />
        </TabsContent>
        <TabsContent value="notes">
          <NotesIdeasPanel projectId={id} notes={notes ?? []} ideas={ideas ?? []} />
        </TabsContent>
        <TabsContent value="versions">
          <VersionsPanel projectId={id} versions={versions ?? []} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
