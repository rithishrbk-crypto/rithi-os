import { Briefcase } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClientsTab } from "@/components/freelance/clients-tab";
import { LeadsTab } from "@/components/freelance/leads-tab";
import { MeetingsTab } from "@/components/freelance/meetings-tab";
import { ProposalsTab } from "@/components/freelance/proposals-tab";
import { PaymentsTab } from "@/components/freelance/payments-tab";
import { FollowUpsTab } from "@/components/freelance/follow-ups-tab";
import { ComingSoon } from "@/components/dashboard/coming-soon";
import type { Tables } from "@/types/database.types";

type LeadWithClient = Tables<"leads"> & { clients: Tables<"clients"> | null };
type MeetingWithClient = Tables<"meetings"> & { clients: Tables<"clients"> | null };
type ProposalWithClient = Tables<"proposals"> & { clients: Tables<"clients"> | null };
type PaymentWithClient = Tables<"payments"> & { clients: Tables<"clients"> | null };
type FollowUpWithClient = Tables<"follow_ups"> & { clients: Tables<"clients"> | null };

export default async function FreelancePage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!isSupabaseConfigured) {
    return (
      <ComingSoon
        icon={Briefcase}
        title="Freelance CRM"
        description="Connect Supabase to start managing leads, clients, meetings, proposals, and payments."
        phase="Setup required"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ComingSoon icon={Briefcase} title="Freelance CRM" description="Sign in to view your CRM." phase="Sign in required" />;
  }

  const [
    { data: clients },
    { data: leads },
    { data: meetings },
    { data: proposals },
    { data: payments },
    { data: followUps },
  ] = await Promise.all([
    supabase.from("clients").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("leads").select("*, clients(*)").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("meetings").select("*, clients(*)").eq("user_id", user.id).order("scheduled_at", { ascending: true }),
    supabase.from("proposals").select("*, clients(*)").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("payments").select("*, clients(*)").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("follow_ups").select("*, clients(*)").eq("user_id", user.id).order("due_date", { ascending: true }),
  ]);

  return (
    <Tabs defaultValue="leads">
      <TabsList className="mb-1 flex-wrap">
        <TabsTrigger value="leads">Leads</TabsTrigger>
        <TabsTrigger value="clients">Clients</TabsTrigger>
        <TabsTrigger value="meetings">Meetings</TabsTrigger>
        <TabsTrigger value="proposals">Proposals</TabsTrigger>
        <TabsTrigger value="payments">Payments</TabsTrigger>
        <TabsTrigger value="followups">Follow-ups</TabsTrigger>
      </TabsList>

      <TabsContent value="leads">
        <LeadsTab leads={(leads ?? []) as LeadWithClient[]} clients={clients ?? []} />
      </TabsContent>
      <TabsContent value="clients">
        <ClientsTab clients={clients ?? []} />
      </TabsContent>
      <TabsContent value="meetings">
        <MeetingsTab meetings={(meetings ?? []) as MeetingWithClient[]} clients={clients ?? []} />
      </TabsContent>
      <TabsContent value="proposals">
        <ProposalsTab proposals={(proposals ?? []) as ProposalWithClient[]} clients={clients ?? []} />
      </TabsContent>
      <TabsContent value="payments">
        <PaymentsTab payments={(payments ?? []) as PaymentWithClient[]} clients={clients ?? []} />
      </TabsContent>
      <TabsContent value="followups">
        <FollowUpsTab followUps={(followUps ?? []) as FollowUpWithClient[]} clients={clients ?? []} />
      </TabsContent>
    </Tabs>
  );
}
