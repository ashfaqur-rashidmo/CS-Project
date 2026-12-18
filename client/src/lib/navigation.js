import { Activity, ArrowLeftRight, FolderLock, KeySquare, LayoutDashboard, Settings, Share2, ShieldCheck, Upload, User, } from "lucide-react";
export const mainNavigation = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "My Files", href: "/files", icon: FolderLock },
    { label: "Upload File", href: "/upload", icon: Upload },
    { label: "Shared Files", href: "/shares", icon: Share2 },
];
export const securityNavigation = [
    { label: "Security Center", href: "/security", icon: ShieldCheck },
    { label: "RSA Encryption", href: "/security/rsa", icon: KeySquare },
    { label: "Diffie-Hellman", href: "/security/dh", icon: ArrowLeftRight },
];
export const accountNavigation = [
    { label: "Activity", href: "/activity", icon: Activity },
    { label: "Profile", href: "/profile", icon: User },
    { label: "Settings", href: "/settings", icon: Settings },
];
// The topbar resolves breadcrumbs with startsWith, so nested security routes
// must be checked before their /security parent.
export const allNavigation = [
    ...securityNavigation.filter((item) => item.href !== "/security"),
    ...mainNavigation,
    ...accountNavigation,
    ...securityNavigation.filter((item) => item.href === "/security"),
];
