"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { allNavigation } from "@/lib/navigation";
import { sampleNotifications } from "@/lib/sample-data";
import { MobileSidebar } from "./mobile-sidebar";
import { UserMenu } from "./user-menu";

/** Sticky bar above the dashboard content. */
export function Topbar() {
  const pathname = usePathname();
  const currentPage =
    allNavigation.find((item) => pathname.startsWith(item.href))?.label ??
    "Overview";

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-md md:px-6">
      <MobileSidebar />

      <div className="flex min-w-0 items-center gap-1.5 text-sm">
        <span className="hidden text-muted-foreground sm:inline">Vault</span>
        <span className="hidden text-muted-foreground/60 sm:inline">/</span>
        <span className="truncate font-medium">{currentPage}</span>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              aria-label="Notifications"
            >
              <Bell />
              <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-primary" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                {sampleNotifications.length} new
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {sampleNotifications.map((notification) => (
              <DropdownMenuItem key={notification.id} className="flex-col items-start gap-0.5">
                <span className="text-sm font-medium">{notification.title}</span>
                <span className="text-xs text-muted-foreground">
                  {notification.description}
                </span>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/activity" className="justify-center text-sm text-primary">
                View activity history
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <ThemeToggle />

        <div className="mx-1 h-6 w-px bg-border" />

        <UserMenu />
      </div>
    </header>
  );
}
