"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  Send,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api";
import {
  bytesToHex,
  generateSharingSecret,
  unwrapFileKey,
  wrapFileKeyForSharing,
} from "@/lib/crypto-algo/vault";
import { createShare, resendShareEmail } from "@/lib/shares-api";

// Random 128-bit share id (hex). The id is public; the secret is not.
function generateShareId() {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
}

const EMPTY_FORM = {
  recipientEmail: "",
  expiresAt: "",
  vaultPassword: "",
};

export function ShareDialog({ file, open, onOpenChange }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { shareId, emailStatus, emailError }
  const [error, setError] = useState(null);
  // Kept in memory only (never in storage) so a failed email can be retried.
  const [keyMaterial, setKeyMaterial] = useState(null);

  function reset() {
    setForm(EMPTY_FORM);
    setResult(null);
    setError(null);
    setKeyMaterial(null);
    setIsSubmitting(false);
  }

  function handleOpenChange(nextOpen) {
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  }

  async function handleCreate(event) {
    event.preventDefault();
    if (isSubmitting || !file) return;

    setIsSubmitting(true);
    setError(null);

    try {
      // 1) Unlock the file key with the vault password (Argon2id + AES-GCM).
      const rawFileKey = await unwrapFileKey(file, form.vaultPassword);

      // 2) Wrap it with a fresh random 256-bit sharing key.
      const sharingSecret = generateSharingSecret();
      const { wrappedFileKey, wrapIv } = await wrapFileKeyForSharing(
        rawFileKey,
        sharingSecret
      );

      // 3) Create the share and let the server email the link.
      // The secret is sent once, in the HTTPS request body, so the server can
      // build the email. It is never stored or logged.
      const shareId = generateShareId();
      const response = await createShare({
        shareId,
        fileId: file.id,
        recipientEmail: form.recipientEmail,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
        wrappedFileKey,
        wrapIv,
        sharingSecret,
      });

      setKeyMaterial({ sharingSecret, wrappedFileKey, wrapIv });
      setResult({
        shareId,
        emailStatus: response.emailStatus,
        emailError: response.emailError,
      });
      setForm((current) => ({ ...current, vaultPassword: "" }));

      if (response.emailStatus === "sent") {
        toast.success("Sharing email sent");
      }
    } catch (caught) {
      setError(
        caught instanceof ApiError || caught instanceof Error
          ? caught.message
          : "Could not create the sharing link."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRetryEmail() {
    if (!result || !keyMaterial || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await resendShareEmail({
        shareId: result.shareId,
        sharingSecret: keyMaterial.sharingSecret,
        wrappedFileKey: keyMaterial.wrappedFileKey,
        wrapIv: keyMaterial.wrapIv,
      });
      setResult((current) => ({
        ...current,
        emailStatus: response.emailStatus,
        emailError: response.emailError,
      }));
      if (response.emailStatus === "sent") {
        toast.success("Sharing email sent");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send the email.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function copyLink() {
    if (!result || !keyMaterial) return;
    const url = `${window.location.origin}/share/${result.shareId}#key=${keyMaterial.sharingSecret}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Sharing link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="size-4 text-primary" />
            Share file securely
          </DialogTitle>
          <DialogDescription>
            <span className="font-medium text-foreground">{file?.originalName}</span>{" "}
            is shared as its existing encrypted copy. Only its key is re-wrapped
            - the file is never decrypted on the server.
          </DialogDescription>
        </DialogHeader>

        {!result ? (
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="share-email">Recipient email</Label>
              <Input
                id="share-email"
                type="email"
                placeholder="person@example.com"
                value={form.recipientEmail}
                onChange={(event) =>
                  setForm((current) => ({ ...current, recipientEmail: event.target.value }))
                }
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="share-expiry">Expiration date (optional)</Label>
              <Input
                id="share-expiry"
                type="datetime-local"
                value={form.expiresAt}
                onChange={(event) =>
                  setForm((current) => ({ ...current, expiresAt: event.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="share-vault-password">Vault password</Label>
              <Input
                id="share-vault-password"
                type="password"
                autoComplete="off"
                placeholder="Needed to unlock the file key"
                value={form.vaultPassword}
                onChange={(event) =>
                  setForm((current) => ({ ...current, vaultPassword: event.target.value }))
                }
                required
              />
              <p className="text-[11px] text-muted-foreground">
                Used only in your browser to unlock the file key. It is not sent
                to the server.
              </p>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-muted-foreground">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-300" />
              <p>
                <span className="font-medium text-foreground">The link is a bearer credential.</span>{" "}
                Anyone with the complete link can download the file until it
                expires or you revoke it. Email delivery does not prove the
                recipient is the only person who can open it.
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />}
              {isSubmitting ? "Creating sharing link..." : "Create and send sharing link"}
            </Button>
          </form>
        ) : (
          <div className="space-y-4">
            {result.emailStatus === "sent" ? (
              <div className="flex items-start gap-2 rounded-lg border border-success/30 bg-success/5 p-3 text-sm text-success">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <p>The sharing link was emailed successfully.</p>
              </div>
            ) : (
              <div className="space-y-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
                <div className="flex items-start gap-2 text-amber-700 dark:text-amber-300">
                  <Mail className="mt-0.5 size-4 shrink-0" />
                  <p>
                    {result.emailError ||
                      "The email could not be sent. The sharing link exists but nobody has received it yet."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={handleRetryEmail} disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />}
                    Retry email
                  </Button>
                  <Button size="sm" variant="ghost" onClick={copyLink}>
                    <Copy />
                    Copy link manually
                  </Button>
                </div>
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              You can revoke this link at any time from the Shared Links page.
            </p>

            <Button variant="secondary" className="w-full" onClick={() => handleOpenChange(false)}>
              Done
            </Button>
          </div>
        )}

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
