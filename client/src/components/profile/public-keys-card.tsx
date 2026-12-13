"use client";

import { Copy, KeyRound, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const publicKeys = [
  {
    label: "RSA-OAEP · file key protection",
    fingerprint: "9f2c 75ab 11de 44c8 7a03 d9e5 6b21 f8c0",
  },
  {
    label: "RSA-PSS · digital signatures",
    fingerprint: "3d81 c0f4 92ba 671e 58ad 2207 ee45 9b16",
  },
];

async function copyFingerprint(fingerprint: string) {
  try {
    await navigator.clipboard.writeText(fingerprint);
    toast.success("Fingerprint copied");
  } catch {
    toast.error("Could not copy the fingerprint");
  }
}

/** Public key card. Private keys are never shown or uploaded. */
export function PublicKeysCard() {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-primary" />
            <CardTitle>Public keys</CardTitle>
          </div>
          <Badge variant="outline">Preview</Badge>
        </div>
        <CardDescription>
          These keys can be shared. The matching private keys stay in your
          browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {publicKeys.map((key) => (
          <div key={key.label} className="space-y-1.5">
            <p className="text-sm font-medium">{key.label}</p>
            <div className="flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg bg-muted px-3 py-2 font-mono text-xs">
                {key.fingerprint}
              </code>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => copyFingerprint(key.fingerprint)}
                aria-label={`Copy fingerprint for ${key.label}`}
              >
                <Copy />
              </Button>
            </div>
          </div>
        ))}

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
