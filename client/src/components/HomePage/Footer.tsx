import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

const productLinks = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "My Files", href: "/files" },
  { label: "Security Center", href: "/security" },
];

const accountLinks = [
  { label: "Sign in", href: "/login" },
  { label: "Create account", href: "/register" },
  { label: "Settings", href: "/settings" },
];

/** Footer for the landing page. */
export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <BrandLogo />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              A secure personal file vault built with Next.js, Express, MongoDB,
              and the Web Crypto API.
            </p>
          </div>

          <div className="flex gap-12 text-sm">
            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Product
              </p>
              <ul className="space-y-2">
                {productLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Account
              </p>
              <ul className="space-y-2">
                {accountLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t pt-6 text-xs text-muted-foreground">
          <p>
            © 2026 SecureVault · Computer Security Course Project. This is a UI
            preview; the backend and cryptographic features are implemented in
            later phases.
          </p>
        </div>
      </div>
    </footer>
  );
}
