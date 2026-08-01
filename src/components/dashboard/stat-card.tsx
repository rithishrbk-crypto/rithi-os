import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  accent?: "primary" | "accent" | "success" | "warning" | "danger";
  hint?: string;
}

const accentMap = {
  primary: "from-primary/25 to-primary/5 text-primary",
  accent: "from-accent/25 to-accent/5 text-accent",
  success: "from-success/25 to-success/5 text-success",
  warning: "from-warning/25 to-warning/5 text-warning",
  danger: "from-danger/25 to-danger/5 text-danger",
};

export function StatCard({ label, value, icon: Icon, accent = "primary", hint }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3.5 p-5">
        <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br", accentMap[accent])}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
          <p className="text-xl font-semibold leading-tight">{value}</p>
          {hint && <p className="text-[11px] text-muted-foreground/70">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
