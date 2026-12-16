"use client";

import { Copy, KeyRound, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

async function copyFingerprint(fingerprint: string) {
  try {
    await navigator.clipboard.writeText(fingerprint);
    toast.success("Key copied");
  } catch {
    toast.error("Could not copy the key");
  }
}

/** Public key card. Private keys are never shown or uploaded. */
export function PublicKeysCard() {
  const { user } = useAuth();

  const keys = [
    { label: "RSA-OAEP · file key protection", value: user?.publicEncryptionKey },
    { label: "RSA-PSS · digital signatures", value: user?.publicSigningKey },
  ].filter(
    (key): key is { label: string; value: string } => Boolean(key.value)
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <KeyRound className="size-4 text-primary" />
          <CardTitle>Public keys</CardTitle>
        </div>
        <CardDescription>
          These keys can be shared. The matching private keys stay in your
          browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {keys.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed px-4 py-10 text-center">
            <KeyRound className="mb-3 size-6 text-muted-foreground" />
            <p className="text-sm font-medium">No public keys yet</p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Your browser will generate your key pair in a later phase. Private
              keys never leave your device.
            </p>
          </div>
        ) : (
          keys.map((key) => (
            <div key={key.label} className="space-y-1.5">
              <p className="text-sm font-medium">{key.label}</p>
              <div className="flex items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-lg bg-muted px-3 py-2 font-mono text-xs">
                  {key.value}
                </code>
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => copyFingerprint(key.value)}
                  aria-label={`Copy key for ${key.label}`}
                >
                  <Copy />
                </Button>
              </div>
            </div>
          ))
        )}

        <div className="flex items-start gap-2 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
          <p>
            Private keys are generated in the browser and are never sent to the
            Express server.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
