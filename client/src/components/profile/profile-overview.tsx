"use client";

import { BadgeCheck, CalendarDays, KeyRound } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { PageHeader } from "@/components/page-header";
import { ProfileForm } from "@/components/profile/profile-form";
import { PublicKeysCard } from "@/components/profile/public-keys-card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getInitials } from "@/lib/format";

/** Profile page body, filled with the authenticated user's real data. */
export function ProfileOverview() {
  const { user } = useAuth();
  const hasKeys = Boolean(user?.publicSigningKey || user?.publicEncryptionKey);

  const memberSince = user
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      })
    : "—";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Manage your account details and review the public keys linked to your vault."
      />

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

            <Separator className="my-5" />

            <div className="w-full space-y-3 text-left text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="size-4" />
                  Member since
                </span>
                <span className="font-medium">{memberSince}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <BadgeCheck className="size-4" />
                  Account status
                </span>
                <Badge variant="outline">Active</Badge>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <KeyRound className="size-4" />
                  Public keys
                </span>
                <Badge variant="outline">
                  {hasKeys ? "Generated" : "Not generated"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <ProfileForm />
          <PublicKeysCard />

          <Card>
            <CardHeader>
              <CardTitle>Account security</CardTitle>
              <CardDescription>
                Password and session controls will be connected once the
                backend supports them.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">Password</p>
                  <p className="text-xs text-muted-foreground">
                    Stored as an Argon2id hash on the server.
                  </p>
                </div>
                <Button variant="outline" size="sm" disabled>
                  Change password
                </Button>
              </div>
              <Separator />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">Two-factor authentication</p>
                  <p className="text-xs text-muted-foreground">
                    Add a second step when signing in.
                  </p>
                </div>
                <Badge variant="outline">Planned</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
