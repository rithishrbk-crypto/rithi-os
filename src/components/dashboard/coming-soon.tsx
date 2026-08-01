import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ComingSoonProps {
  icon: LucideIcon;
  title: string;
  description: string;
  phase: string;
}

export function ComingSoon({ icon: Icon, title, description, phase }: ComingSoonProps) {
  return (
    <div className="glass flex min-h-[60vh] flex-col items-center justify-center rounded-2xl p-10 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10">
        <Icon className="h-7 w-7 text-primary" />
      </div>
      <Badge variant="accent" className="mb-3">
        {phase}
      </Badge>
      <h2 className="mb-2 text-lg font-semibold">{title}</h2>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
