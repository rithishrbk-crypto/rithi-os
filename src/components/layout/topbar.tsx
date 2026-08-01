"use client";

import { usePathname } from "next/navigation";
import { Search } from "lucide-react";

import { NAV_ITEMS } from "@/lib/constants/nav";
import { useUIStore } from "@/store/ui-store";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { NotificationsMenu } from "@/components/layout/notifications-menu";
import { UserNav } from "@/components/layout/user-nav";
import type { Tables } from "@/types/database.types";

interface TopbarProps {
  profile: Tables<"profiles"> | null;
  email: string | null;
  notifications: Tables<"notifications">[];
}

export function Topbar({ profile, email, notifications }: TopbarProps) {
  const pathname = usePathname();
  const setCommandPaletteOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const current = NAV_ITEMS.find((item) => pathname === item.href || pathname.startsWith(item.href + "/"));

  return (
    <header className="sticky top-3 z-20 mb-4">
      <div className="glass flex h-16 items-center justify-between gap-3 rounded-2xl px-4">
        <div className="flex items-center gap-3">
          <MobileSidebar />
          <div>
            <h1 className="text-sm font-semibold leading-tight">{current?.title ?? "RITHI OS"}</h1>
            <p className="hidden text-xs text-muted-foreground sm:block">{current?.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="hidden items-center gap-2 rounded-xl border border-border bg-surface/50 px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground sm:flex"
          >
            <Search className="h-4 w-4" />
            <span>Quick search…</span>
            <span className="kbd">⌘K</span>
          </button>
          <NotificationsMenu notifications={notifications} />
          <UserNav fullName={profile?.full_name ?? null} email={email} avatarUrl={profile?.avatar_url ?? null} />
        </div>
      </div>
    </header>
  );
}
