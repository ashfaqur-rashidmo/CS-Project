"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** Bottom call-to-action section. Its buttons follow the authentication state. */
export function FinalCta() {
  const { user, isLoading } = useAuth();

  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-violet-700 px-6 py-14 text-center text-white sm:px-12">
        <div className="bg-grid absolute inset-0 opacity-10" />
        <div className="relative mx-auto max-w-2xl">
          <span className="mx-auto mb-5 flex size-12 items-center justify-center rounded-full bg-white/10">
            <ShieldCheck className="size-6" />
          </span>
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Ready to lock down your files?
          </h2>
          <p className="mt-3 text-sm text-white/75 sm:text-base">
            Create an account, generate your keys in the browser, and upload
            your first encrypted file.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            {isLoading ? (
              <Skeleton className="h-9 w-64 bg-white/20" />
            ) : user ? (
              <Button variant="secondary" size="lg" asChild>
                <Link href="/dashboard">
                  Go to Dashboard
                  <ArrowRight />
                </Link>
              </Button>
            ) : (
              <>
                <Button variant="secondary" size="lg" asChild>
                  <Link href="/register">
                    Get started
                    <ArrowRight />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  asChild
                  className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  <Link href="/login">Sign in</Link>
                </Button>
              </>
            )}
          </div>

          <p className="mt-6 text-xs text-white/60">
            UI preview for a Computer Security course project.
          </p>
        </div>
      </div>
    </section>
  );
}
