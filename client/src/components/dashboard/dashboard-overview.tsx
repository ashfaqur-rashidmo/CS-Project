"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  FolderLock,
  HardDrive,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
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
import { ApiError } from "@/lib/api";
import { listFiles } from "@/lib/files-api";
import { formatFileSize } from "@/lib/format";
import type { VaultFileRecord } from "@/lib/types";

/** Dashboard body. Shows real data from the API and empty states otherwise. */
export function DashboardOverview() {
  const { user } = useAuth();
  const [files, setFiles] = useState<VaultFileRecord[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadFiles() {
      try {
        const data = await listFiles();
        if (!cancelled) setFiles(data);
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof ApiError ? error.message : "Could not load your files."
          );
        }
      }
    }

    void loadFiles();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalBytes =
    files?.reduce((sum, file) => sum + file.sizeBytes, 0) ?? 0;
  const firstName = user?.name.split(" ")[0] ?? "there";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description={`Welcome back, ${firstName}. Here is what is happening in your vault.`}
        actions={
          <Button asChild>
            <Link href="/upload">
              <Upload />
              Upload file
            </Link>
          </Button>
        }
      />

      {loadError && (
        <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <p>{loadError}</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="My files"
          value={files ? String(files.length) : "…"}
          hint={
            files && files.length === 0
              ? "No files yet - upload your first file"
              : "Encrypted files in your vault"
          }
          icon={FolderLock}
        />
        <StatCard
          title="Storage used"
          value={files ? formatFileSize(totalBytes) : "…"}
          hint="Encrypted size of your files"
          icon={HardDrive}
          tone="neutral"
        />
        <StatCard
          title="File encryption"
          value="AES-256-GCM"
          hint="Encrypted in your browser before upload"
          icon={Lock}
          tone="success"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="border-b">
            <CardTitle>Your file vault</CardTitle>
            <CardDescription>
              View, download, decrypt, or delete your stored encrypted files.
            </CardDescription>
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
                Your uploaded files are listed on the My Files page.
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
            <CardContent className="flex flex-col items-center justify-center gap-2 py-10 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Activity className="size-5" />
              </span>
              <p className="text-sm font-medium">No activity yet</p>
              <p className="text-xs text-muted-foreground">
                Vault events will appear here once the backend records them.
              </p>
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
                  <CardDescription>Current implementation</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <SecurityRow label="Password hashing (Argon2id)" status="Implemented" />
              <SecurityRow label="File encryption (AES-256-GCM)" status="Implemented" />
              <SecurityRow label="RSA-OAEP / RSA-PSS key pairs" status="Planned" />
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
