"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "./auth-provider";

// Wraps pages that need a signed-in user.
// While the session is checked it shows a loading screen; if there is no
// valid session it redirects to /login. This is only the frontend guard -
// the backend APIs check the session independently.
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-muted-foreground">
        <ShieldCheck className="size-8" />
        <p className="flex items-center gap-2 text-sm">
          <Loader2 className="size-4 animate-spin" />
          Checking your session...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
