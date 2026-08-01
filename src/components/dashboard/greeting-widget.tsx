import { Quote } from "lucide-react";
import { quoteOfTheDay } from "@/lib/constants/quotes";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Burning the midnight oil";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}

export function GreetingWidget({ name }: { name: string }) {
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <div className="glow-primary relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-surface to-accent/10 p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-10 right-24 h-32 w-32 rounded-full bg-accent/20 blur-3xl" />
      <p className="text-sm text-muted-foreground">{today}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
        {getGreeting()}, <span className="text-gradient">{name}</span>
      </h1>
      <div className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
        <Quote className="mt-0.5 h-4 w-4 shrink-0 text-primary/70" />
        <p className="italic">{quoteOfTheDay()}</p>
      </div>
    </div>
  );
}
