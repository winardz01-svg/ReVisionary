import {
  BookOpen,
  CalendarDays,
  ChartColumn,
  LayoutDashboard,
  Settings,
  SquarePen,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  section: "workspace" | "account";
  keywords: string[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    description: "Your academic command centre",
    icon: LayoutDashboard,
    section: "workspace",
    keywords: ["home", "overview", "today"],
  },
  {
    href: "/learn",
    label: "Learn",
    description: "AI tutor, summaries, quizzes, mind maps and more",
    icon: BookOpen,
    section: "workspace",
    keywords: ["tutor", "summarizer", "quiz", "mind map", "analogies", "council", "diagnosis", "ai"],
  },
  {
    href: "/practice",
    label: "Practice",
    description: "IB-style questions, mark schemes and feedback",
    icon: SquarePen,
    section: "workspace",
    keywords: ["questions", "past papers", "papers", "mark scheme", "exam"],
  },
  {
    href: "/plan",
    label: "Study Planner",
    description: "Daily and weekly revision planning",
    icon: CalendarDays,
    section: "workspace",
    keywords: ["planner", "tasks", "schedule", "calendar", "deadlines"],
  },
  {
    href: "/progress",
    label: "Progress",
    description: "Mastery, accuracy, study time and reflection",
    icon: ChartColumn,
    section: "workspace",
    keywords: ["analytics", "mastery", "stats", "wellbeing", "reflection"],
  },
  {
    href: "/settings",
    label: "Settings",
    description: "Profile, subjects, appearance and data",
    icon: Settings,
    section: "account",
    keywords: ["profile", "subjects", "theme", "data", "notifications"],
  },
];

export function getNavItemForPath(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
}

export function getPageTitle(pathname: string): { title: string; section?: string } {
  if (pathname === "/practice" || pathname === "/practice/") {
    return { title: "Practice", section: "Workspace" };
  }
  if (pathname.startsWith("/practice/")) {
    return { title: "Question workspace", section: "Practice" };
  }
  const nav = NAV_ITEMS.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  if (nav) return { title: nav.label, section: pathname.startsWith("/settings") ? "Account" : "Workspace" };
  if (pathname === "/") return { title: "Revisionary" };
  return { title: "Revisionary", section: "Workspace" };
}
