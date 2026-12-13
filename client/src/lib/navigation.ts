import {
  Activity,
  FolderLock,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Upload,
  User,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const mainNavigation: NavigationItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Files", href: "/files", icon: FolderLock },
  { label: "Upload File", href: "/upload", icon: Upload },
  { label: "Security Center", href: "/security", icon: ShieldCheck },
  { label: "Activity History", href: "/activity", icon: Activity },
];

export const accountNavigation: NavigationItem[] = [
  { label: "Profile", href: "/profile", icon: User },
  { label: "Settings", href: "/settings", icon: Settings },
];

export const allNavigation = [...mainNavigation, ...accountNavigation];
