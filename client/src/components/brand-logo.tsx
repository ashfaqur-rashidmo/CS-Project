import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  showTagline?: boolean;
  inverted?: boolean;
};

/** The product mark used on the landing page, auth pages, and sidebar. */
export function BrandLogo({
  className,
  showTagline = true,
  inverted = false,
}: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2.5 rounded-lg",
        inverted && "text-white",
        className
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
        <ShieldCheck className="size-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-base font-semibold tracking-tight">
          SecureVault
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 text-[11px]",
              inverted ? "text-white/60" : "text-muted-foreground"
            )}
          >
            Encrypted file storage
          </span>
        )}
      </span>
    </Link>
  );
}
