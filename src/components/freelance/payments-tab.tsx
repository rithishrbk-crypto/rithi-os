"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, IndianRupee, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { createPayment, markPaymentPaid } from "@/lib/actions/freelance";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Tables } from "@/types/database.types";

type ActionResult = { error?: string; success?: boolean } | undefined;
type Payment = Tables<"payments"> & { clients: Tables<"clients"> | null };

const statusVariant = { pending: "warning", partial: "accent", paid: "success", overdue: "danger" } as const;

export function PaymentsTab({ payments, clients }: { payments: Payment[]; clients: Tables<"clients">[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    async (_prev, formData) => (await createPayment(formData)) as ActionResult,
    undefined
  );

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success("Payment tracked");
      setOpen(false);
    }
  }, [state]);

  async function handleMarkPaid(id: string) {
    const res = await markPaymentPaid(id);
    if (res?.error) toast.error(res.error);
    else toast.success("Marked paid — logged to Finance");
  }

  const totalPending = payments.filter((p) => p.status !== "paid").reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Outstanding: <span className="font-semibold text-foreground">{formatCurrency(totalPending)}</span>
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus /> Add Payment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Track a payment</DialogTitle>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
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
                  <Label htmlFor="amount">Amount</Label>
                  <Input id="amount" name="amount" type="number" required />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="due_date">Due date</Label>
                <Input id="due_date" name="due_date" type="date" />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" loading={pending}>
                  Add payment
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {payments.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
          <IndianRupee className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No payments tracked yet.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {payments.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{formatCurrency(p.amount)}</p>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    {p.clients && <span>{p.clients.name}</span>}
                    {p.due_date && <span>· Due {formatDate(p.due_date)}</span>}
                  </div>
                </div>
                <Badge variant={statusVariant[p.status]} className="shrink-0">
                  {p.status}
                </Badge>
                {p.status !== "paid" && (
                  <Button size="sm" variant="outline" onClick={() => handleMarkPaid(p.id)}>
                    <Check className="h-3.5 w-3.5" /> Mark paid
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
