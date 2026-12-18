"use client";
import { BadgeCheck, CalendarDays } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { PageHeader } from "@/components/page-header";
import { ProfileForm } from "@/components/profile/profile-form";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getInitials } from "@/lib/format";
/** Profile page body, filled with the authenticated user's real data. */
export function ProfileOverview() {
    const { user } = useAuth();
    const createdAt = user?.createdAt ? new Date(user.createdAt) : null;
    const memberSince = createdAt && !Number.isNaN(createdAt.getTime())
        ? createdAt.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
        })
        : "—";
    return (<div className="space-y-6">
      <PageHeader title="Profile" description="Review the account details associated with your vault."/>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="h-fit">
          <CardContent className="flex flex-col items-center text-center">
            <Avatar className="size-20">
              <AvatarFallback className="bg-primary/10 text-xl font-semibold text-primary">
                {getInitials(user?.name ?? "")}
              </AvatarFallback>
            </Avatar>
            <h2 className="mt-4 font-heading text-lg font-semibold">
              {user?.name ?? "Account"}
            </h2>
            <p className="text-sm text-muted-foreground">{user?.email ?? ""}</p>

            <Separator className="my-5"/>

            <div className="w-full space-y-3 text-left text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="size-4"/>
                  Member since
                </span>
                <span className="font-medium">{memberSince}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <BadgeCheck className="size-4"/>
                  Account status
                </span>
                <Badge variant="outline">{user ? "Active" : "—"}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <ProfileForm />
        </div>
      </div>
    </div>);
}
