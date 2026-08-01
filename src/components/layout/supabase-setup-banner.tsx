import { AlertTriangle } from "lucide-react";

export function SupabaseSetupBanner() {
  return (
    <div className="sticky top-0 z-40 w-full bg-gradient-to-r from-warning/90 to-warning/70 px-4 py-2 text-center text-xs font-medium text-black">
      <div className="mx-auto flex max-w-[1600px] items-center justify-center gap-2">
        <AlertTriangle className="h-3.5 w-3.5" />
        Supabase isn&apos;t connected yet — running with placeholder data. Add your project URL &amp; anon key to{" "}
        <code className="rounded bg-black/10 px-1">.env.local</code> to enable real auth &amp; data.
      </div>
    </div>
  );
}
