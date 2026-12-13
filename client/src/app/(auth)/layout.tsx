import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

const highlights = [
  "Files are encrypted before they leave your browser.",
  "Your RSA private keys never reach the server.",
  "Every upload can be verified with a digital signature.",
];

/** Split-screen wrapper shared by the login and register pages. */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-zinc-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="bg-grid mask-fade absolute inset-0 opacity-20" />
        <div className="absolute -top-24 -left-24 size-80 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="absolute -right-16 bottom-0 size-80 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="relative">
          <BrandLogo inverted />
        </div>

        <div className="relative max-w-md space-y-6">
          <h2 className="font-heading text-3xl font-semibold leading-tight tracking-tight">
            Your private files deserve private storage.
          </h2>
          <p className="text-sm leading-relaxed text-white/70">
            SecureVault keeps encryption, key ownership, and digital signatures
            on your side of the connection.
          </p>
          <ul className="space-y-3">
            {highlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2.5 text-sm text-white/80">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                {highlight}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/50">
          SecureVault · Computer Security Course Project
        </p>
      </aside>

      <div className="relative flex min-h-screen flex-col">
        <div className="flex items-center justify-between px-6 py-5">
          <div className="lg:hidden">
            <BrandLogo showTagline={false} />
          </div>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              Back home
            </Link>
          </div>
        </div>

        <main className="flex flex-1 items-center justify-center px-6 py-8">
          {children}
        </main>

        <p className="px-6 py-5 text-center text-xs text-muted-foreground">
          Protected by design · UI preview for the Computer Security course project
        </p>
      </div>
    </div>
  );
}
