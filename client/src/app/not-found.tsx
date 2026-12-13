import Link from "next/link";
import { ArrowLeft, ShieldQuestion } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div className="bg-grid mask-fade absolute inset-0 opacity-50" />
      <div className="relative flex flex-col items-center">
        <BrandLogo showTagline={false} />
        <span className="mt-10 flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <ShieldQuestion className="size-8" />
        </span>
        <p className="mt-6 text-xs font-medium uppercase tracking-wider text-primary">
          404 · Page not found
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight">
          This page is not in your vault.
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          The link may be broken, or the page may have moved. Head back to
          safety and try again.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/">
              <ArrowLeft />
              Back to home
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard">Open dashboard</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
