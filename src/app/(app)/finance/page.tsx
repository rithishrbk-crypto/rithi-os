import { Wallet, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AddTransactionDialog } from "@/components/finance/add-transaction-dialog";
import { FinanceCharts } from "@/components/finance/finance-charts";
import { TransactionsList } from "@/components/finance/transactions-list";
import { StatCard } from "@/components/dashboard/stat-card";
import { ComingSoon } from "@/components/dashboard/coming-soon";
import { formatCurrency } from "@/lib/utils";

export default async function FinancePage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!isSupabaseConfigured) {
    return (
      <ComingSoon
        icon={Wallet}
        title="Finance"
        description="Connect Supabase to start tracking income, expenses, and savings."
        phase="Setup required"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ComingSoon icon={Wallet} title="Finance" description="Sign in to view your finances." phase="Sign in required" />;
  }

  const [{ data: transactions }, { data: categories }] = await Promise.all([
    supabase.from("finance_transactions").select("*").eq("user_id", user.id).order("occurred_on", { ascending: false }),
    supabase.from("finance_categories").select("*").eq("user_id", user.id),
  ]);

  const all = transactions ?? [];
  const totalIncome = all.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = all.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const totalSavings = all.filter((t) => t.type === "savings").reduce((s, t) => s + Number(t.amount), 0);
  const net = totalIncome - totalExpense;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-end">
        <AddTransactionDialog categories={categories ?? []} />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total Income" value={formatCurrency(totalIncome)} icon={TrendingUp} accent="success" />
        <StatCard label="Total Expenses" value={formatCurrency(totalExpense)} icon={TrendingDown} accent="danger" />
        <StatCard label="Savings" value={formatCurrency(totalSavings)} icon={PiggyBank} accent="accent" />
        <StatCard label="Net" value={formatCurrency(net)} icon={Wallet} accent={net >= 0 ? "success" : "danger"} />
      </div>

      <FinanceCharts transactions={all} />
      <TransactionsList transactions={all} />
    </div>
  );
}
