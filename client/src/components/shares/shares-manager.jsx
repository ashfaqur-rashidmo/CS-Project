"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Clock,
  Copy,
  Loader2,
  Mail,
  RefreshCw,
  Share2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiError } from "@/lib/api";
import {
  generateSharingSecret,
  unwrapFileKey,
  wrapFileKeyForSharing,
} from "@/lib/crypto-algo/vault";
import { getFileMetadata } from "@/lib/files-api";
import { listShares, resendShareEmail, revokeShare } from "@/lib/shares-api";

const EMAIL_LABELS = {
  sent: "Sent",
  failed: "Failed",
  not_configured: "Email not configured",
  pending: "Pending",
};

function formatDate(value) {
  if (!value) return "Never";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export function SharesManager() {
  const [shares, setShares] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [shareToRevoke, setShareToRevoke] = useState(null);
  const [isRevoking, setIsRevoking] = useState(false);
  const [shareToRetry, setShareToRetry] = useState(null);
  const [retryPassword, setRetryPassword] = useState("");
  const [retryError, setRetryError] = useState(null);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const data = await listShares();
        if (!cancelled) setShares(data);
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof ApiError ? error.message : "Could not load sharing links."
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  async function confirmRevoke() {
    if (!shareToRevoke) return;
    setIsRevoking(true);
    try {
      await revokeShare(shareToRevoke.shareId);
      setShares((current) =>
        current.map((share) =>
          share.shareId === shareToRevoke.shareId
            ? { ...share, status: "revoked", revokedAt: new Date().toISOString() }
            : share
        )
      );
      toast.success("Sharing link revoked");
      setShareToRevoke(null);
    } catch (error) {
      toast.error("Revoke failed", {
        description: error instanceof ApiError ? error.message : "Please try again.",
      });
    } finally {
      setIsRevoking(false);
    }
  }

  async function handleRetryEmail(event) {
    event.preventDefault();
    if (!shareToRetry || isRetrying) return;

    setIsRetrying(true);
    setRetryError(null);

    try {
      // Re-wrap the file key with a new sharing key: the old secret is gone.
      // The vault password is used only in this browser.
      const metadata = await getFileMetadata(shareToRetry.fileId);
      const rawFileKey = await unwrapFileKey(metadata, retryPassword);
      const sharingSecret = generateSharingSecret();
      const { wrappedFileKey, wrapIv } = await wrapFileKeyForSharing(
        rawFileKey,
        sharingSecret
      );

      const response = await resendShareEmail({
        shareId: shareToRetry.shareId,
        sharingSecret,
        wrappedFileKey,
        wrapIv,
      });

      setShares((current) =>
        current.map((share) =>
          share.shareId === shareToRetry.shareId
            ? { ...share, emailStatus: response.emailStatus }
            : share
        )
      );

      if (response.emailStatus === "sent") {
        toast.success("Sharing email sent");
        setShareToRetry(null);
      } else {
        setRetryError(response.emailError || "The email could not be sent.");
      }
      setRetryPassword("");
    } catch (error) {
      setRetryError(
        error instanceof Error ? error.message : "Could not retry the email."
      );
    } finally {
      setIsRetrying(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-xl border bg-card px-6 py-16 text-muted-foreground">
        <Loader2 className="mr-2 size-5 animate-spin" />
        Loading sharing links...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-destructive">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">Could not load sharing links</p>
            <p className="mt-1 text-sm">{loadError}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 border-destructive/30 bg-transparent text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setReloadToken((token) => token + 1)}
            >
              <RefreshCw />
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="border-b">
          <CardTitle>Your sharing links</CardTitle>
          <CardDescription>
            Links you created. The sharing secret is never stored here - revoke a
            link to block access.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          {shares.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Share2 className="size-6" />
              </span>
              <h2 className="font-medium">No sharing links yet</h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Use the Share button on any file in My Files to create one.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>File</TableHead>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Link</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shares.map((share) => {
                    const isActive = share.status === "active";
                    const canRetry = isActive && share.emailStatus !== "sent";
                    return (
                      <TableRow key={share.shareId}>
                        <TableCell className="max-w-[220px] truncate font-medium" title={share.fileName}>
                          {share.fileName}
                        </TableCell>
                        <TableCell className="text-muted-foreground">{share.recipientEmail}</TableCell>
                        <TableCell className="text-muted-foreground">{formatDate(share.createdAt)}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {share.expiresAt ? formatDate(share.expiresAt) : "Never"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{EMAIL_LABELS[share.emailStatus] ?? share.emailStatus}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              share.status === "active"
                                ? "text-success"
                                : share.status === "expired"
                                  ? "text-warning"
                                  : "text-destructive"
                            }
                          >
                            {share.status === "active" && <Clock className="size-3" />}
                            {share.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <span title="The link secret is shown only when a share is created.">
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                disabled
                                aria-label={`Copy link for ${share.fileName}`}
                              >
                                <Copy />
                              </Button>
                            </span>
                            {canRetry && (
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Retry email for ${share.fileName}`}
                                onClick={() => {
                                  setShareToRetry(share);
                                  setRetryPassword("");
                                  setRetryError(null);
                                }}
                              >
                                <Mail />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground hover:text-destructive"
                              aria-label={`Revoke ${share.fileName}`}
                              disabled={!isActive}
                              onClick={() => setShareToRevoke(share)}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Revoke confirmation */}
      <AlertDialog
        open={shareToRevoke !== null}
        onOpenChange={(open) => {
          if (!open && !isRevoking) setShareToRevoke(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke this sharing link?</AlertDialogTitle>
            <AlertDialogDescription>
              The link for {shareToRevoke?.fileName} sent to{" "}
              {shareToRevoke?.recipientEmail} will stop working immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isRevoking}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isRevoking}
              onClick={(event) => {
                event.preventDefault();
                void confirmRevoke();
              }}
            >
              {isRevoking && <Loader2 className="animate-spin" />}
              Revoke link
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Retry email */}
      <Dialog
        open={shareToRetry !== null}
        onOpenChange={(open) => {
          if (!open && !isRetrying) setShareToRetry(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Retry email delivery</DialogTitle>
            <DialogDescription>
              A new sharing key will be created for {shareToRetry?.fileName}. The
              old link stops working, and the new link is emailed to{" "}
              {shareToRetry?.recipientEmail}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRetryEmail} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="retry-vault-password">Vault password</Label>
              <Input
                id="retry-vault-password"
                type="password"
                autoComplete="off"
                value={retryPassword}
                onChange={(event) => setRetryPassword(event.target.value)}
                required
              />
              <p className="text-[11px] text-muted-foreground">
                Used only in your browser to unlock the file key.
              </p>
            </div>

            {retryError && (
              <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                {retryError}
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShareToRetry(null)} disabled={isRetrying}>
                Cancel
              </Button>
              <Button type="submit" disabled={isRetrying}>
                {isRetrying ? <Loader2 className="animate-spin" /> : <RefreshCw />}
                Retry email
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
