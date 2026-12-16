"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileSignature,
  Fingerprint,
  KeyRound,
  Lock,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { FileTypeIcon } from "@/components/file-type-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

const trustPoints = [
  "Client-side encryption",
  "Private keys stay local",
  "Tamper-evident files",
];

const fileProtections = [
  { label: "AES-256-GCM file encryption", icon: Lock },
  { label: "RSA-OAEP key wrapped", icon: KeyRound },
  { label: "SHA3-256 digest verified", icon: Fingerprint },
  { label: "RSA-PSS signature valid", icon: FileSignature },
];

/** Top section of the landing page. */
export function Hero() {
  const { user, isLoading } = useAuth();

  return (
    <section className="relative overflow-hidden border-b">
      <div className="bg-grid mask-fade absolute inset-0 opacity-60" />
      <div className="absolute -top-40 right-0 size-[520px] rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -bottom-40 -left-20 size-[420px] rounded-full bg-violet-500/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
        <div>
          <Badge variant="outline" className="mb-5 gap-1.5 bg-background/70">
            <Sparkles className="size-3.5 text-primary" />
            Computer Security Course Project
          </Badge>

          <h1 className="font-heading text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Your files, locked down and{" "}
            <span className="bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent">
              truly private.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            SecureVault encrypts your files in the browser, keeps private keys on
            your device, and signs every upload so tampering cannot go unnoticed.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {isLoading ? (
              // Avoid flashing the signed-out CTA before the session is known.
              <Skeleton className="h-9 w-44" />
            ) : user ? (
              <Button size="lg" asChild>
                <Link href="/dashboard">
                  Go to Dashboard
                  <ArrowRight />
                </Link>
              </Button>
            ) : (
              <Button size="lg" asChild>
                <Link href="/register">
                  Create your vault
                  <ArrowRight />
                </Link>
              </Button>
            )}
            <Button size="lg" variant="outline" asChild>
              <Link href="#security">Explore the security</Link>
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
            {trustPoints.map((point) => (
              <span key={point} className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-success" />
                {point}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-primary/20 via-violet-500/10 to-transparent blur-2xl" />

          <Card className="relative shadow-xl">
            <CardHeader className="border-b">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <FileTypeIcon category="document" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      Q4 Financial Report.pdf
                    </p>
                    <p className="text-xs text-muted-foreground">
                      2.4 MB · Dec 12, 2026
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge variant="secondary">
                    <Lock className="size-3" />
                    Encrypted
                  </Badge>
                  {/* This card illustrates the product; it is not real user data. */}
                  <Badge variant="outline" className="text-[10px]">
                    Example
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {fileProtections.map((protection) => (
                <div
                  key={protection.label}
                  className="flex items-center gap-2 text-sm"
                >
                  <protection.icon className="size-4 text-success" />
                  <span className="text-muted-foreground">
                    {protection.label}
                  </span>
                  <CheckCircle2 className="ml-auto size-4 text-success" />
                </div>
              ))}

              <Separator />

              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  Private key location
                </span>
                <span className="font-medium text-success">This browser</span>
              </div>
            </CardContent>
          </Card>

          <div className="absolute -top-4 -left-4 hidden items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs font-medium shadow-sm sm:flex">
            <Fingerprint className="size-3.5 text-sky-500" />
            SHA3-256
          </div>
          <div className="absolute -right-4 bottom-20 hidden items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs font-medium shadow-sm sm:flex">
            <FileSignature className="size-3.5 text-amber-500" />
            RSA-PSS signed
          </div>
          <div className="absolute -bottom-5 left-8 hidden items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs font-medium shadow-sm sm:flex">
            <KeyRound className="size-3.5 text-violet-500" />
            Key never leaves your device
          </div>
        </div>
      </div>
    </section>
  );
}
