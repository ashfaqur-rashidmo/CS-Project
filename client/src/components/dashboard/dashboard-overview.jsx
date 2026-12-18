"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    FolderLock,
    HardDrive,
    Link2,
    RotateCcw,
    Share2,
    ShieldAlert,
    ShieldCheck,
    Upload,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { FileTypeIcon, fileCategoryLabels, } from "@/components/file-type-icon";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";
import { listFiles } from "@/lib/files-api";
import { formatFileSize } from "@/lib/format";
import { listShares } from "@/lib/shares-api";

const MAX_RECENT = 5;
/** Dashboard body. All statistics and lists come from the files/shares APIs. */
export function DashboardOverview() {
    const { user } = useAuth();
    const [files, setFiles] = useState(null);
    const [shares, setShares] = useState(null);
    const [filesError, setFilesError] = useState(null);
    const [sharesError, setSharesError] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [reloadToken, setReloadToken] = useState(0);
    useEffect(() => {
        let cancelled = false;
        async function loadDashboard() {
            setIsLoading(true);
            setFilesError(null);
            setSharesError(null);
            // The two endpoints are independent: one failing must not hide the other.
            const [filesResult, sharesResult] = await Promise.allSettled([
                listFiles(),
                listShares(),
            ]);
            if (cancelled)
                return;
            if (filesResult.status === "fulfilled") {
                setFiles(filesResult.value);
            }
            else {
                setFiles(null);
                setFilesError(errorMessage(filesResult.reason, "Could not load your files."));
            }
            if (sharesResult.status === "fulfilled") {
                setShares(sharesResult.value);
            }
            else {
                setShares(null);
                setSharesError(errorMessage(sharesResult.reason, "Could not load your sharing activity."));
            }
            setIsLoading(false);
        }
        void loadDashboard();
        return () => {
            cancelled = true;
        };
    }, [reloadToken]);
    const recentFiles = useMemo(() => [...(files ?? [])]
        .sort((a, b) => timeValue(b.createdAt) - timeValue(a.createdAt))
        .slice(0, MAX_RECENT), [files]);
    const recentShares = useMemo(() => [...(shares ?? [])]
        .sort((a, b) => timeValue(b.createdAt) - timeValue(a.createdAt))
        .slice(0, MAX_RECENT), [shares]);
    // Storage is the sum of the encrypted bytes actually stored on the server.
    const totalBytes = files
        ? files.reduce((sum, file) => sum + (file.encryptedSizeBytes ?? 0), 0)
        : null;
    const sharedFileCount = shares ? new Set(shares.map((share) => share.fileId)).size : null;
    const activeShareCount = shares
        ? shares.filter((share) => share.status === "active").length
        : null;
    const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
    const errorMessages = [filesError, sharesError].filter(Boolean);
    return (<div className="space-y-6">
      <PageHeader title="Overview" description={`Welcome back, ${firstName}. Here is what is happening in your vault.`} actions={<Button asChild>
            <Link href="/upload">
              <Upload />
              Upload file
            </Link>
          </Button>}/>

      {errorMessages.length > 0 && (<div className="flex flex-wrap items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">
          <ShieldAlert className="mt-0.5 size-4 shrink-0"/>
          <div className="flex-1 space-y-0.5">
            <p className="font-medium">Some vault data could not be loaded.</p>
            {errorMessages.map((message, index) => (<p key={index}>{message}</p>))}
          </div>
          <Button variant="outline" size="sm" onClick={() => setReloadToken((value) => value + 1)}>
            <RotateCcw />
            Retry
          </Button>
        </div>)}

      {isLoading ? (<OverviewSkeleton/>) : (<>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Encrypted files" value={files ? String(files.length) : "—"} hint={files && files.length === 0
              ? "No files yet - upload your first file"
              : "Encrypted files in your vault"} icon={FolderLock}/>
          <StatCard title="Storage used" value={totalBytes === null ? "—" : formatFileSize(totalBytes)} hint="Encrypted size of your files" icon={HardDrive} tone="neutral"/>
          <StatCard title="Files shared" value={sharedFileCount === null ? "—" : String(sharedFileCount)} hint="Distinct files you have shared" icon={Share2}/>
          <StatCard title="Active shares" value={activeShareCount === null ? "—" : String(activeShareCount)} hint="Sharing links still active" icon={Link2} tone="success"/>
        </div>

        <Card size="sm">
          <CardHeader className="border-b">
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Common next steps in your vault.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Button asChild>
              <Link href="/upload">
                <Upload />
                Upload File
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/files">
                <FolderLock />
                View Files
              </Link>
            </Button>
            <div className="flex flex-col gap-1">
              <Button variant="outline" asChild>
                <Link href="/files">
                  <Share2 />
                  Share File
                </Link>
              </Button>
              <span className="text-xs text-muted-foreground">Choose a file, then use Share</span>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader className="border-b">
              <CardTitle>Recent uploads</CardTitle>
              <CardDescription>Your latest uploaded files.</CardDescription>
              <CardAction>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/files">
                    View all
                    <ArrowRight />
                  </Link>
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className="py-2">
              {filesError ? (<p className="py-8 text-center text-sm text-destructive">{filesError}</p>) : recentFiles.length === 0 ? (<div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                  <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <FolderLock className="size-5"/>
                  </span>
                  <p className="text-sm font-medium">No uploads yet</p>
                  <p className="max-w-xs text-xs text-muted-foreground">
                    Upload a file and it will appear here after being encrypted in your browser.
                  </p>
                </div>) : (<div className="divide-y">
                {recentFiles.map((file) => {
                        const category = categoryFromMimeType(file.mimeType, file.originalName);
                        return (<Link href="/files" key={file.id} className="flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted/50">
                      <FileTypeIcon category={category} className="size-9"/>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium" title={file.originalName}>
                          {file.originalName}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {fileCategoryLabels[category]} · {formatFileSize(file.sizeBytes)}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {formatDate(file.createdAt)}
                      </span>
                      <ArrowRight className="size-4 shrink-0 text-muted-foreground"/>
                    </Link>);
                    })}
              </div>)}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader className="border-b">
                <CardTitle>Recent sharing activity</CardTitle>
                <CardDescription>Your latest sharing links.</CardDescription>
                <CardAction>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/shares">
                      View all
                      <ArrowRight />
                    </Link>
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent className="py-2">
                {sharesError ? (<p className="py-8 text-center text-sm text-destructive">{sharesError}</p>) : recentShares.length === 0 ? (<div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                    <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Share2 className="size-5"/>
                    </span>
                    <p className="text-sm font-medium">No sharing activity yet</p>
                    <p className="max-w-xs text-xs text-muted-foreground">
                      When you share a file, the link and its recipient will appear here.
                    </p>
                  </div>) : (<div className="divide-y">
                  {recentShares.map((share) => (<Link href="/shares" key={share.shareId} className="block rounded-lg px-2 py-3 transition-colors hover:bg-muted/50">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-medium" title={share.fileName}>
                          {share.fileName}
                        </p>
                        <StatusBadge status={share.status}/>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {share.recipientEmail}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {formatDate(share.createdAt)}
                      </p>
                    </Link>))}
                </div>)}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-success/10 text-success">
                    <ShieldCheck className="size-5"/>
                  </span>
                  <div>
                    <CardTitle>Security status</CardTitle>
                    <CardDescription>Current implementation</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <SecurityRow label="Password hashing (Argon2id)" status="Active"/>
                <SecurityRow label="File encryption (AES-256-GCM)" status="Active"/>
                <SecurityRow label="RSA-OAEP encryption demo" status="Demo only" demo/>
                <SecurityRow label="Diffie-Hellman exchange demo" status="Demo only" demo/>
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
      </>)}
    </div>);
}
function SecurityRow({ label, status, demo = false }) {
    return (<div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <Badge variant="outline" className={demo ? "text-muted-foreground" : "text-success"}>
        {status}
      </Badge>
    </div>);
}
function StatusBadge({ status }) {
    const tone = status === "active"
        ? "text-success"
        : status === "expired"
            ? "text-warning"
            : "text-destructive";
    return (<Badge variant="outline" className={tone}>{status}</Badge>);
}
function categoryFromMimeType(mimeType, name) {
    const lowerName = (name || "").toLowerCase();
    const mime = (mimeType || "").toLowerCase();
    if (mime.startsWith("image/"))
        return "image";
    if (mime.startsWith("video/"))
        return "video";
    if (mime.startsWith("audio/"))
        return "audio";
    if (mime.includes("pdf") || mime.includes("word") || mime.includes("document") || mime.includes("text") || mime.includes("spreadsheet") || mime.includes("presentation"))
        return "document";
    if (mime.includes("zip") || mime.includes("rar") || mime.includes("7z") || mime.includes("tar") || mime.includes("gzip"))
        return "archive";
    if (mime.includes("javascript") || mime.includes("json") || mime.includes("xml") || mime.includes("html") || mime.includes("css"))
        return "code";
    const ext = lowerName.split(".").pop() || "";
    if (["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp"].includes(ext))
        return "image";
    if (["mp4", "mov", "avi", "mkv", "webm"].includes(ext))
        return "video";
    if (["mp3", "wav", "ogg", "m4a", "flac"].includes(ext))
        return "audio";
    if (["pdf", "doc", "docx", "txt", "md", "rtf", "xls", "xlsx", "ppt", "pptx", "csv"].includes(ext))
        return "document";
    if (["zip", "rar", "7z", "tar", "gz"].includes(ext))
        return "archive";
    if (["js", "ts", "tsx", "jsx", "py", "java", "c", "cpp", "cs", "sql", "json", "xml", "html", "css", "sh"].includes(ext))
        return "code";
    return "other";
}
function formatDate(value) {
    if (!value)
        return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}
function timeValue(value) {
    const time = new Date(value).getTime();
    return Number.isFinite(time) ? time : 0;
}
function errorMessage(error, fallback) {
    return error instanceof ApiError ? error.message : fallback;
}
function OverviewSkeleton() {
    return (<div className="space-y-6" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (<Card key={index} size="sm">
            <CardHeader className="space-y-2">
              <Skeleton className="h-4 w-24"/>
              <Skeleton className="h-8 w-20"/>
              <Skeleton className="h-3 w-32"/>
            </CardHeader>
          </Card>))}
      </div>
      <Card size="sm">
        <CardContent className="flex flex-wrap gap-3">
          <Skeleton className="h-9 w-28"/>
          <Skeleton className="h-9 w-28"/>
          <Skeleton className="h-9 w-28"/>
        </CardContent>
      </Card>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="space-y-2 border-b">
            <Skeleton className="h-5 w-40"/>
            <Skeleton className="h-4 w-64"/>
          </CardHeader>
          <CardContent className="space-y-3 py-4">
            {Array.from({ length: 3 }, (_, index) => (<div key={index} className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-lg"/>
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3"/>
                  <Skeleton className="h-3 w-1/3"/>
                </div>
                <Skeleton className="h-3 w-24"/>
              </div>))}
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader className="space-y-2 border-b">
              <Skeleton className="h-5 w-44"/>
              <Skeleton className="h-4 w-56"/>
            </CardHeader>
            <CardContent className="space-y-3 py-4">
              {Array.from({ length: 2 }, (_, index) => (<div key={index} className="space-y-2">
                  <Skeleton className="h-4 w-3/4"/>
                  <Skeleton className="h-3 w-1/2"/>
                </div>))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="space-y-2">
              <Skeleton className="size-10 rounded-full"/>
              <Skeleton className="h-5 w-36"/>
              <Skeleton className="h-4 w-40"/>
            </CardHeader>
            <CardContent className="space-y-3">
              {Array.from({ length: 4 }, (_, index) => (<Skeleton key={index} className="h-4 w-full"/>))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>);
}
