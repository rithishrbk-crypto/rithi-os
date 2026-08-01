"use client";

import { toast } from "sonner";
import { Trash2, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { deleteTransaction } from "@/lib/actions/finance";
import type { Tables } from "@/types/database.types";

const typeIcon = { income: TrendingUp, expense: TrendingDown, savings: PiggyBank };
const typeColor = { income: "text-success", expense: "text-danger", savings: "text-accent" };

export function TransactionsList({ transactions }: { transactions: Tables<"finance_transactions">[] }) {
  async function handleDelete(id: string) {
    const res = await deleteTransaction(id);
    if (res?.error) toast.error(res.error);
    else toast.success("Transaction removed");
  }

  if (transactions.length === 0) {
    return (
      <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl py-16 text-center">
        <PiggyBank className="h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">No transactions logged yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {transactions.map((t) => {
        const Icon = typeIcon[t.type];
        return (
          <Card key={t.id}>
            <CardContent className="flex items-center gap-3 p-3.5">
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 ${typeColor[t.type]}`}>
                <Icon className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{t.description || t.source || t.type}</p>
                <p className="text-xs text-muted-foreground">{formatDate(t.occurred_on)}</p>
              </div>
              <span className={`shrink-0 text-sm font-semibold ${typeColor[t.type]}`}>
                {t.type === "expense" ? "-" : "+"}
                {formatCurrency(Number(t.amount))}
              </span>
              <button onClick={() => handleDelete(t.id)} className="shrink-0 rounded-lg p-1.5 text-muted-foreground/60 hover:bg-danger/10 hover:text-danger">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
