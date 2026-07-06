import {
  LayoutGrid,
  BookOpen,
  ClipboardList,
  FileText,
  GraduationCap,
  BarChart3,
  Users,
  UsersRound,
  Upload,
  PenSquare,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

// Order and labels mirror the Figma sidebar.
export const studentNav: NavItem[] = [
  { label: "Dashboard", href: "/student/dashboard", icon: LayoutGrid },
  { label: "Lessons", href: "/student/lessons", icon: BookOpen },
  { label: "Practice", href: "/student/practice", icon: ClipboardList },
  { label: "Mock", href: "/student/mock", icon: FileText },
  { label: "Vocabulary", href: "/student/vocabulary", icon: GraduationCap },
  { label: "Analytics", href: "/student/analytics", icon: BarChart3 },
];

export const adminNav: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutGrid },
  { label: "Students", href: "/admin/students", icon: Users },
  { label: "Groups", href: "/admin/groups", icon: UsersRound },
  { label: "Content", href: "/admin/content", icon: Upload },
  { label: "Grading", href: "/admin/grading", icon: PenSquare },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
];
