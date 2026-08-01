import { Lightbulb } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AddIdeaDialog } from "@/components/startup-vault/add-idea-dialog";
import { IdeaCard } from "@/components/startup-vault/idea-card";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export default async function StartupVaultPage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!isSupabaseConfigured) {
    return (
      <ComingSoon
        icon={Lightbulb}
        title="Startup Vault"
        description="Connect Supabase to start capturing and organizing your startup ideas."
        phase="Setup required"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ComingSoon icon={Lightbulb} title="Startup Vault" description="Sign in to view your idea vault." phase="Sign in required" />;
  }

  const { data: ideas } = await supabase
    .from("startup_ideas")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <AddIdeaDialog />
      </div>

      {!ideas || ideas.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-20 text-center">
          <Lightbulb className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">Your idea vault is empty. Capture your first spark.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ideas.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} />
          ))}
        </div>
      )}
    </div>
  );
}
