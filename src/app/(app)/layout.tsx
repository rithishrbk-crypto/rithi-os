import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/app-shell";
import { SupabaseSetupBanner } from "@/components/layout/supabase-setup-banner";
import type { Tables } from "@/types/database.types";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  let profile: Tables<"profiles"> | null = null;
  let email: string | null = null;
  let notifications: Tables<"notifications">[] = [];

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      email = user.email ?? null;
      const [{ data: profileData }, { data: notificationsData }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase
          .from("notifications")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(20),
      ]);
      profile = profileData ?? null;
      notifications = notificationsData ?? [];
    }
  }

  return (
    <>
      {!isSupabaseConfigured && <SupabaseSetupBanner />}
      <AppShell profile={profile} email={email} notifications={notifications}>
        {children}
      </AppShell>
    </>
  );
}
