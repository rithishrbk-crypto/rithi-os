import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AuthCodeErrorPage() {
  return (
    <div className="rithi-canvas flex min-h-screen items-center justify-center p-6">
      <div className="glass w-full max-w-sm rounded-2xl p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger/15 text-danger">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="mb-1.5 text-lg font-semibold">Sign-in link expired</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          That link is no longer valid. Head back and try signing in again.
        </p>
        <Button asChild className="w-full">
          <Link href="/login">Back to login</Link>
        </Button>
      </div>
    </div>
  );
}
