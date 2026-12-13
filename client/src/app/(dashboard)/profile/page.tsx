import type { Metadata } from "next";
import { BadgeCheck, CalendarDays, HardDrive, ShieldCheck } from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { formatFileSize, getStoragePercentage } from "@/lib/format";
import { sampleUser, storageUsage } from "@/lib/sample-data";

export const metadata: Metadata = {
  title: "Profile",
};

export default function ProfilePage() {
  const storagePercentage = getStoragePercentage(
    storageUsage.usedBytes,
    storageUsage.totalBytes
  );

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
                {sampleUser.initials}
              </AvatarFallback>
            </Avatar>
            <h2 className="mt-4 font-heading text-lg font-semibold">
              {sampleUser.name}
            </h2>
            <p className="text-sm text-muted-foreground">{sampleUser.email}</p>
            <Badge variant="secondary" className="mt-3">
              {sampleUser.accountType}
            </Badge>

            <Separator className="my-5" />

            <div className="w-full space-y-3 text-left text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="size-4" />
                  Member since
                </span>
                <span className="font-medium">{sampleUser.memberSince}</span>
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
                  <ShieldCheck className="size-4" />
                  Encryption
                </span>
                <Badge variant="outline">Planned</Badge>
              </div>
            </div>

            <Separator className="my-5" />

            <div className="w-full space-y-2 text-left">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <HardDrive className="size-3.5" />
                  Storage
                </span>
                <span className="font-medium">{storagePercentage}%</span>
              </div>
              <Progress value={storagePercentage} className="h-1.5" />
              <p className="text-xs text-muted-foreground">
                {formatFileSize(storageUsage.usedBytes)} of{" "}
                {formatFileSize(storageUsage.totalBytes)}
              </p>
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
                Password and session controls will be connected to the auth
                backend.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">Password</p>
                  <p className="text-xs text-muted-foreground">
                    Last changed on September 3, 2026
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
