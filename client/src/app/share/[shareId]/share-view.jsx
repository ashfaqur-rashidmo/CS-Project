"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Download,
  FileText,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { decryptSharedFile } from "@/lib/crypto-algo/vault";
import { triggerBrowserDownload } from "@/lib/download";
import { formatFileSize } from "@/lib/format";
import { downloadSharedFileBlob, getShareMetadata } from "@/lib/shares-api";

// The sharing secret travels in the URL fragment: #key=<64 hex chars>.
const SECRET_PATTERN = /^#key=([a-f0-9]{64})$/;

export function ShareView({ shareId }) {
  const [metadata, setMetadata] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [hasSecret, setHasSecret] = useState(true);
  const [downloadError, setDownloadError] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  // Holds the secret in memory only - never in storage.
  const secretRef = useRef(undefined);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      // 1) Read the fragment once, then remove it from the visible URL so it
      // cannot leak through screenshots, history, or copied links.
      if (secretRef.current === undefined) {
        const match = SECRET_PATTERN.exec(window.location.hash);
        secretRef.current = match ? match[1] : null;
        if (window.location.hash) {
          window.history.replaceState(null, "", window.location.pathname);
        }
      }

      try {
        const data = await getShareMetadata(shareId);
        if (cancelled) return;
        setMetadata(data);
        setHasSecret(secretRef.current !== null);
      } catch (error) {
        if (cancelled) return;
        setLoadError(
          error instanceof ApiError
            ? error.message
            : "Could not load the shared file."
        );
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [shareId]);

  async function handleDownload() {
    if (!metadata || !secretRef.current || isDownloading) return;

    setIsDownloading(true);
    setDownloadError(null);

    try {
      const blob = await downloadSharedFileBlob(shareId);
      const ciphertext = new Uint8Array(await blob.arrayBuffer());

      // Unwrap the file key with the sharing secret, then decrypt locally.
      const decrypted = await decryptSharedFile({
        ciphertext,
        iv: metadata.iv,
        wrappedFileKey: metadata.wrappedFileKey,
        wrapIv: metadata.wrapIv,
        sharingSecret: secretRef.current,
        fileName: metadata.fileName,
        mimeType: metadata.mimeType,
      });

      triggerBrowserDownload(decrypted.bytes, decrypted.fileName, decrypted.mimeType);
    } catch (error) {
      setDownloadError(
        error instanceof Error ? error.message : "Could not download the file."
      );
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="border-b text-center">
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <FileText className="size-6" />
        </div>
        <CardTitle>Shared file</CardTitle>
        <CardDescription>
          Someone shared an encrypted file with you. No account is needed.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-10 text-muted-foreground">
            <Loader2 className="mr-2 size-5 animate-spin" />
            Loading...
          </div>
        ) : loadError ? (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">{loadError}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                The link may be invalid, expired, or revoked.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-2 rounded-lg border bg-muted/10 p-4">
              <p className="truncate text-sm font-medium" title={metadata?.fileName}>
                {metadata?.fileName}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary">{metadata?.mimeType || "file"}</Badge>
                <span>{formatFileSize(metadata?.sizeBytes ?? 0)}</span>
                {metadata?.expiresAt && (
                  <span>· expires {new Date(metadata.expiresAt).toLocaleString()}</span>
                )}
              </div>
            </div>

            {!hasSecret && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-muted-foreground">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-300" />
                <p>
                  This link is incomplete: the decryption key after <code>#</code> is
                  missing. Open the exact link from your email.
                </p>
              </div>
            )}

            {downloadError && (
              <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p>{downloadError}</p>
              </div>
            )}

            <Button
              className="w-full"
              onClick={() => void handleDownload()}
              disabled={!hasSecret || isDownloading}
            >
              {isDownloading ? <Loader2 className="animate-spin" /> : <Download />}
              {isDownloading ? "Decrypting..." : "Download and decrypt"}
            </Button>

            <div className="flex items-start gap-2 rounded-lg border bg-muted/20 p-3 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
              <p>
                The file is decrypted in your browser. The decryption key stays in
                this tab and is removed from the address bar as soon as the page
                opens.
              </p>
            </div>

            <div className="flex items-start gap-2 rounded-lg border p-3 text-xs text-muted-foreground">
              <Lock className="mt-0.5 size-4 shrink-0" />
              <p>
                Anyone with this complete link can download the file until it
                expires or the owner revokes it. Do not forward it.
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
