"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { useLogout } from "@/components/auth/use-logout";
import { BrandLogo } from "@/components/brand-logo";
import { Separator } from "@/components/ui/separator";
import { accountNavigation, mainNavigation } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type SidebarContentProps = {
  onNavigate?: () => void;
  className?: string;
};

function NavigationLink({
  href,
  label,
  icon: Icon,
  isActive,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
      )}
    >
      <Icon
        className={cn(
          "size-4",
          isActive ? "text-primary" : "text-muted-foreground"
        )}
      />
      {label}
    </Link>
  );
}

/** Sidebar contents reused by the desktop sidebar and the mobile sheet. */
export function SidebarContent({ onNavigate, className }: SidebarContentProps) {
  const pathname = usePathname();
  const logoutAndRedirect = useLogout();

  function isActive(href: string) {
    if (href === "/dashboard") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className={cn("flex h-full flex-col gap-6 p-4", className)}>
      <BrandLogo className="px-2 py-1" />

      <nav className="flex flex-1 flex-col gap-6">
        <div className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Vault
          </p>
          {mainNavigation.map((item) => (
            <NavigationLink
              key={item.href}
              {...item}
              isActive={isActive(item.href)}
              onNavigate={onNavigate}
            />
          ))}
        </div>

        <div className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Account
          </p>
          {accountNavigation.map((item) => (
            <NavigationLink
              key={item.href}
              {...item}
              isActive={isActive(item.href)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </nav>

      <div className="space-y-3">
        <Separator />

        <button
          type="button"
          onClick={async () => {
            onNavigate?.();
            await logoutAndRedirect();
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="size-4" />
          Log out
        </button>
      </div>
    </div>
  );
}
