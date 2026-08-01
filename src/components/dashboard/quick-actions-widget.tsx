"use client";

import Link from "next/link";
import { Plus, ListTodo, Rocket, Wallet, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const actions = [
  { label: "New Task", href: "/planner", icon: ListTodo, accent: "from-primary/25 to-primary/5 text-primary" },
  { label: "New Project", href: "/projects", icon: Rocket, accent: "from-accent/25 to-accent/5 text-accent" },
  { label: "Log Expense", href: "/finance", icon: Wallet, accent: "from-warning/25 to-warning/5 text-warning" },
  { label: "New Goal", href: "/goals", icon: Target, accent: "from-success/25 to-success/5 text-success" },
];

export function QuickActionsWidget() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <Plus className="h-4 w-4 text-primary" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {actions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="group flex flex-col items-center gap-2 rounded-xl border border-border/60 bg-surface/30 px-3 py-4 text-center transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-surface-2/50"
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${action.accent}`}>
              <action.icon className="h-4.5 w-4.5" />
            </div>
            <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground">{action.label}</span>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
