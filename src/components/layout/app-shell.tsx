"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { CommandPalette } from "@/components/layout/command-palette";
import type { Tables } from "@/types/database.types";

interface AppShellProps {
  profile: Tables<"profiles"> | null;
  email: string | null;
  notifications: Tables<"notifications">[];
  children: React.ReactNode;
}

export function AppShell({ profile, email, notifications, children }: AppShellProps) {
  return (
    <div className="rithi-canvas flex min-h-screen">
      <div className="mx-auto flex w-full max-w-[1600px] gap-4 p-3">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <Topbar profile={profile} email={email} notifications={notifications} />
          <main className="pb-6">{children}</main>
        </div>
      </div>
      <CommandPalette />
    </div>
  );
}
