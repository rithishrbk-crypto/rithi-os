import {
  LayoutDashboard,
  GraduationCap,
  ListTodo,
  Rocket,
  Briefcase,
  Lightbulb,
  Sparkles,
  CalendarDays,
  Target,
  BarChart3,
  Trophy,
  Wallet,
  Timer,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  shortcut?: string;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard, shortcut: "D", description: "Your daily overview" },
  { title: "College", href: "/college", icon: GraduationCap, shortcut: "C", description: "Subjects, assignments & notes" },
  { title: "Daily Planner", href: "/planner", icon: ListTodo, shortcut: "P", description: "Tasks & pomodoro" },
  { title: "Projects", href: "/projects", icon: Rocket, shortcut: "J", description: "Manage your builds" },
  { title: "Freelance CRM", href: "/freelance", icon: Briefcase, shortcut: "F", description: "Clients & income" },
  { title: "Startup Vault", href: "/startup-vault", icon: Lightbulb, shortcut: "V", description: "Idea repository" },
  { title: "AI Assistant", href: "/ai-assistant", icon: Sparkles, shortcut: "A", description: "Your AI workspace" },
  { title: "Calendar", href: "/calendar", icon: CalendarDays, shortcut: "L", description: "Everything, on a timeline" },
  { title: "Goals", href: "/goals", icon: Target, shortcut: "G", description: "Daily to yearly goals" },
  { title: "Analytics", href: "/analytics", icon: BarChart3, shortcut: "N", description: "Your trends" },
  { title: "XP & Achievements", href: "/xp", icon: Trophy, shortcut: "X", description: "Levels & badges" },
  { title: "Finance", href: "/finance", icon: Wallet, shortcut: "M", description: "Income & expenses" },
  { title: "Focus Mode", href: "/focus", icon: Timer, shortcut: "Z", description: "Distraction-free" },
  { title: "Developer Hub", href: "/developer-hub", icon: Terminal, shortcut: "H", description: "Keys, links & deploys" },
];

export const SETTINGS_ITEM: NavItem = {
  title: "Settings",
  href: "/settings",
  icon: LayoutDashboard,
  description: "Preferences & profile",
};
