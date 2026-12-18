"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileSignature, Fingerprint, KeyRound, Sparkles, } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
const trustPoints = [
    "Client-side encryption",
    "Private keys stay local",
    "Tamper-evident files",
];
/** Top section of the landing page. */
export function Hero() {
    const { user, isLoading } = useAuth();
    return (<section className="relative overflow-hidden border-b">
      <div className="bg-grid mask-fade absolute inset-0 opacity-60"/>
      <div className="absolute -top-40 right-0 size-[520px] rounded-full bg-primary/10 blur-3xl"/>
      <div className="absolute -bottom-40 -left-20 size-[420px] rounded-full bg-violet-500/10 blur-3xl"/>

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
        <div>
          <Badge variant="outline" className="mb-5 gap-1.5 bg-background/70">
            <Sparkles className="size-3.5 text-primary"/>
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
        <Skeleton className="h-9 w-44"/>) : user ? (<Button size="lg" asChild>
                <Link href="/dashboard">
                  Go to Dashboard
                  <ArrowRight />
                </Link>
              </Button>) : (<Button size="lg" asChild>
                <Link href="/register">
                  Create your vault
                  <ArrowRight />
                </Link>
              </Button>)}
            <Button size="lg" variant="outline" asChild>
              <Link href="#security">Explore the security</Link>
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
            {trustPoints.map((point) => (<span key={point} className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-success"/>
                {point}
              </span>))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-primary/20 via-violet-500/10 to-transparent blur-2xl"/>

          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border bg-background/50 shadow-xl">
            <Image
              src="/secure-vault-hero-light.svg"
              alt="Secure digital vault with encrypted files and shielded sharing connections"
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 28rem"
              className="object-cover dark:hidden"
            />
            <Image
              src="/secure-vault-hero-dark.svg"
              alt=""
              aria-hidden="true"
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 28rem"
              className="hidden object-cover dark:block"
            />
          </div>

          <div className="absolute -top-4 -left-4 hidden items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs font-medium shadow-sm sm:flex">
            <Fingerprint className="size-3.5 text-sky-500"/>
            SHA3-256
          </div>
          <div className="absolute -right-4 bottom-20 hidden items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs font-medium shadow-sm sm:flex">
            <FileSignature className="size-3.5 text-amber-500"/>
            RSA-PSS signed
          </div>
          <div className="absolute -bottom-5 left-8 hidden items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs font-medium shadow-sm sm:flex">
            <KeyRound className="size-3.5 text-violet-500"/>
            Key never leaves your device
          </div>
        </div>
      </div>
    </section>);
}
