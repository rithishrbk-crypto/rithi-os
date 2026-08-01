"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, ChevronsLeft, ChevronsRight, Search } from "lucide-react";

import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/constants/nav";
import { useUIStore } from "@/store/ui-store";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const setCommandPaletteOpen = useUIStore((s) => s.setCommandPaletteOpen);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 76 : 264 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="sticky top-3 z-30 hidden h-[calc(100dvh-1.5rem)] shrink-0 md:flex md:flex-col"
    >
      <div className="glass flex h-full flex-col rounded-2xl p-3">
        {/* Brand */}
        <div className={cn("mb-4 flex items-center gap-2.5 px-2 pt-1", collapsed && "justify-center px-0")}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/30">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          {!collapsed && (
            <span className="text-sm font-semibold tracking-tight">
              <span className="text-gradient">RITHI</span> OS
            </span>
          )}
        </div>

        {/* Search / command palette trigger */}
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className={cn(
            "mb-3 flex items-center gap-2 rounded-xl border border-border bg-surface/50 px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground",
            collapsed && "justify-center px-0 py-2.5"
          )}
        >
          <Search className="h-4 w-4 shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">Search</span>
              <span className="kbd">⌘K</span>
            </>
          )}
        </button>

        {/* Nav items */}
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const link = (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all",
                  collapsed && "justify-center px-0",
                  active
                    ? "bg-gradient-to-r from-primary/20 to-accent/10 text-foreground shadow-inner"
                    : "hover:bg-white/5 hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    className="absolute left-0 h-6 w-1 rounded-full bg-gradient-to-b from-primary to-accent"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <item.icon className={cn("h-4.5 w-4.5 shrink-0", active && "text-primary")} />
                {!collapsed && <span className="truncate">{item.title}</span>}
              </Link>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="right">{item.title}</TooltipContent>
                </Tooltip>
              );
            }
            return link;
          })}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={toggleSidebar}
          className={cn(
            "mt-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground",
            collapsed && "justify-center px-0"
          )}
        >
          {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </motion.aside>
  );
}
