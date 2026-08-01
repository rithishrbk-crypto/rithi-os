import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/settings/profile-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { Tables } from "@/types/database.types";

export default async function SettingsPage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  let profile: Tables<"profiles"> | null = null;
  let email: string | null = null;

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      email = user.email ?? null;
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      profile = data ?? null;
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <ProfileForm profile={profile} email={email} />

      <Card>
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
          <CardDescription>RITHI OS is designed dark-only for a consistent, focused experience.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-border bg-surface/40 px-4 py-3">
            <div>
              <Label className="text-sm">Dark mode</Label>
              <p className="text-xs text-muted-foreground">Always enabled</p>
            </div>
            <Switch checked disabled />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border bg-surface/40 px-4 py-3">
            <div>
              <Label className="text-sm">Realtime updates</Label>
              <p className="text-xs text-muted-foreground">Sync tasks & notifications live via Supabase Realtime</p>
            </div>
            <Switch checked disabled />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
