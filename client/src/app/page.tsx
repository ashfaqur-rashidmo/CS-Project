import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { FeatureGrid } from "@/components/landing/feature-grid";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { AlgorithmShowcase } from "@/components/landing/algorithm-showcase";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { Button } from "@/components/ui/button";

const quickStats = [
  { value: "256-bit", label: "AES file keys" },
  { value: "2", label: "RSA key pairs per user" },
  { value: "6", label: "Security algorithms" },
  { value: "0", label: "Plaintext files stored" },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />

        <section className="border-b bg-muted/30">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
            {quickStats.map((stat) => (
              <div key={stat.label}>
                <p className="font-heading text-2xl font-semibold tracking-tight">
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        <FeatureGrid />
        <HowItWorks />
        <AlgorithmShowcase />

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
              </div>
              <p className="mt-6 text-xs text-white/60">
                UI preview for a Computer Security course project.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
