import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  FolderLock,
  HardDrive,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { ActivityIcon } from "@/components/activity-icon";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatFileSize, getStoragePercentage } from "@/lib/format";
import {
  sampleActivity,
  sampleUser,
  storageUsage,
} from "@/lib/sample-data";

export const metadata: Metadata = {
  title: "Overview",
};

export default function DashboardPage() {
  const storagePercentage = getStoragePercentage(
    storageUsage.usedBytes,
    storageUsage.totalBytes
  );
  const recentActivity = sampleActivity.slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description={`Welcome back, ${sampleUser.name.split(" ")[0]}. Here is what is happening in your vault.`}
        actions={
          <Button asChild>
            <Link href="/upload">
              <Upload />
              Upload file
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="My files"
          value="View"
          hint="Open your encrypted vault files"
          icon={FolderLock}
        />
        <StatCard
          title="Storage used"
          value={formatFileSize(storageUsage.usedBytes)}
          hint={`${storagePercentage}% of ${formatFileSize(storageUsage.totalBytes)}`}
          icon={HardDrive}
          tone="neutral"
        >
          <Progress value={storagePercentage} className="h-1.5" />
        </StatCard>
        <StatCard
          title="Encrypted files"
          value="100%"
          hint="Every file is protected at rest"
          icon={Lock}
          tone="success"
        />
        <StatCard
          title="Security alerts"
          value="3"
          hint="No unresolved warnings"
          icon={ShieldAlert}
          tone="warning"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="border-b">
            <CardTitle>Recently uploaded</CardTitle>
            <CardDescription>Your latest encrypted files.</CardDescription>
            <CardAction>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/files">
                  View all
                  <ArrowRight />
                </Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <FolderLock className="size-6" />
            </span>
            <div>
              <p className="font-medium">Open your file vault</p>
              <p className="mt-1 text-sm text-muted-foreground">
                View, download, decrypt, or delete your stored encrypted files.
              </p>
            </div>
            <Button asChild className="mt-2">
              <Link href="/files">Go to My Files</Link>
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Recent activity</CardTitle>
              <CardDescription>Latest vault events.</CardDescription>
              <CardAction>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/activity">View all</Link>
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivity.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <ActivityIcon type={item.type} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-success/10 text-success">
                  <ShieldCheck className="size-5" />
                </span>
                <div>
                  <CardTitle>Security status</CardTitle>
                  <CardDescription>Design preview</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <SecurityRow label="File encryption (AES-256-GCM)" status="Planned" />
              <SecurityRow label="Password hashing (Argon2id)" status="Planned" />
              <SecurityRow label="Private key storage" status="Browser only" />
            </CardContent>
            <CardFooter className="justify-center border-t py-3">
              <Button variant="link" size="sm" asChild>
                <Link href="/security">
                  Open Security Center
                  <ArrowRight />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SecurityRow({ label, status }: { label: string; status: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <Badge variant="outline">{status}</Badge>
    </div>
  );
}
