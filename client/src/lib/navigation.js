import { Activity, FolderLock, LayoutDashboard, Settings, Share2, ShieldCheck, Upload, User, } from "lucide-react";
export const mainNavigation = [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "My Files", href: "/files", icon: FolderLock },
    { label: "Upload File", href: "/upload", icon: Upload },
    { label: "Shared Links", href: "/shares", icon: Share2 },
    { label: "Security Center", href: "/security", icon: ShieldCheck },
    { label: "Activity History", href: "/activity", icon: Activity },
];
export const accountNavigation = [
    { label: "Profile", href: "/profile", icon: User },
    { label: "Settings", href: "/settings", icon: Settings },
];
export const allNavigation = [...mainNavigation, ...accountNavigation];
