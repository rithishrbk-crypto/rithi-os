import { Rocket } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AddProjectDialog } from "@/components/projects/add-project-dialog";
import { ProjectCard } from "@/components/projects/project-card";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export default async function ProjectsPage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!isSupabaseConfigured) {
    return (
      <ComingSoon
        icon={Rocket}
        title="Project Manager"
        description="Connect Supabase to start tracking projects, kanban boards, milestones, and bugs."
        phase="Setup required"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ComingSoon icon={Rocket} title="Project Manager" description="Sign in to view your projects." phase="Sign in required" />;
  }

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <AddProjectDialog />
      </div>

      {!projects || projects.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-20 text-center">
          <Rocket className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No projects yet. Start your first build.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
