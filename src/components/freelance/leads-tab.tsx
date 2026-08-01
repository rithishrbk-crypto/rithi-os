"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, TrendingUp, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { createLead, updateLeadStage, deleteLead } from "@/lib/actions/freelance";
import { formatCurrency } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;
type Lead = Tables<"leads"> & { clients: Tables<"clients"> | null };

const STAGES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "proposal_sent", label: "Proposal sent" },
  { value: "negotiating", label: "Negotiating" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
];

export function LeadsTab({ leads, clients }: { leads: Lead[]; clients: Tables<"clients">[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createLead(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Lead added");
      setOpen(false);
    }
  }, [state]);

  async function handleStageChange(id: string, stage: string) {
    const res = await updateLeadStage(id, stage);
    if (res?.error) toast.error(res.error);
  }

  async function handleDelete(id: string) {
    const res = await deleteLead(id);
    if (res?.error) toast.error(res.error);
    else toast.success("Lead removed");
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus /> Add Lead
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add lead</DialogTitle>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" placeholder="Website redesign for Acme Co." required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="client_id">Client</Label>
                  <Select name="client_id">
                    <SelectTrigger id="client_id">
                      <SelectValue placeholder="None" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="estimated_value">Est. value</Label>
                  <Input id="estimated_value" name="estimated_value" type="number" placeholder="50000" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="source">Source</Label>
                <Input id="source" name="source" placeholder="Referral, LinkedIn, Upwork…" />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" loading={pending}>
                  Add lead
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {leads.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
          <TrendingUp className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No leads in the pipeline yet.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {leads.map((lead) => (
            <Card key={lead.id}>
              <CardContent className="flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{lead.title}</p>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    {lead.clients && <span>{lead.clients.name}</span>}
                    {lead.estimated_value && <span>· {formatCurrency(lead.estimated_value)}</span>}
                  </div>
                </div>
                <Select defaultValue={lead.stage} onValueChange={(v) => handleStageChange(lead.id, v)}>
                  <SelectTrigger className="h-8 w-40 shrink-0 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STAGES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <button onClick={() => handleDelete(lead.id)} className="shrink-0 rounded-lg p-1.5 text-muted-foreground/60 hover:bg-danger/10 hover:text-danger">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
