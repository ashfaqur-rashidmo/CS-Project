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
import { FileTypeIcon } from "@/components/file-type-icon";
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
  sampleFiles,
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
  const recentFiles = sampleFiles.slice(0, 5);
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
          title="Total files"
          value={String(sampleFiles.length)}
          hint="3 added this week"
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
          <CardContent className="px-0">
            <ul className="divide-y">
              {recentFiles.map((file) => (
                <li
                  key={file.id}
                  className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40 sm:px-6"
                >
                  <FileTypeIcon category={file.category} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.sizeBytes)} · {file.uploadedAt}
                    </p>
                  </div>
                  <Badge variant="secondary" className="hidden sm:inline-flex">
                    Encrypted
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter className="justify-center border-t py-3">
            <Button variant="link" size="sm" asChild>
              <Link href="/files">
                Manage all files
                <ArrowRight />
              </Link>
            </Button>
          </CardFooter>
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
