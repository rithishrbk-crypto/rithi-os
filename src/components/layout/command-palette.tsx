"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Settings, Moon } from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  CommandSeparator,
} from "@/components/ui/command";
import { useUIStore } from "@/store/ui-store";
import { NAV_ITEMS } from "@/lib/constants/nav";
import { signOut } from "@/lib/actions/auth";

export function CommandPalette() {
  const router = useRouter();
  const open = useUIStore((s) => s.commandPaletteOpen);
  const setOpen = useUIStore((s) => s.setCommandPaletteOpen);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!open);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, setOpen]);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search RITHI OS… navigate, create, ask" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Navigate">
          {NAV_ITEMS.map((item) => (
            <CommandItem key={item.href} value={item.title} onSelect={() => go(item.href)}>
              <item.icon className="text-muted-foreground" />
              <div className="flex flex-col">
                <span>{item.title}</span>
                <span className="text-xs text-muted-foreground">{item.description}</span>
              </div>
              {item.shortcut && <CommandShortcut>⌥{item.shortcut}</CommandShortcut>}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Account">
          <CommandItem value="Settings" onSelect={() => go("/settings")}>
            <Settings className="text-muted-foreground" />
            Settings
          </CommandItem>
          <CommandItem value="Toggle theme" onSelect={() => setOpen(false)}>
            <Moon className="text-muted-foreground" />
            Dark mode (always on)
          </CommandItem>
          <CommandItem
            value="Sign out"
            onSelect={() => {
              setOpen(false);
              signOut();
            }}
          >
            <LogOut className="text-muted-foreground" />
            Sign out
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
