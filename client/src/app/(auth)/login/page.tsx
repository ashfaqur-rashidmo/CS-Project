"use client";

import Link from "next/link";
import { LogIn } from "lucide-react";
import { toast } from "sonner";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function LoginPage() {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    toast.info("Sign-in preview", {
      description: "Account authentication will be connected in a later phase.",
    });
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 space-y-1.5">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">
          Welcome back
        </p>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Sign in to your vault
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your account details to unlock your encrypted files.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <button
              type="button"
              onClick={() =>
                toast.info("Password reset is not available yet", {
                  description: "This link will work after the auth backend is built.",
                })
              }
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            name="remember"
            className="size-4 rounded border-input accent-primary"
          />
          Keep me signed in on this device
        </label>

        <Button type="submit" className="w-full">
          <LogIn />
          Sign in
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs text-muted-foreground">New to SecureVault?</span>
        <Separator className="flex-1" />
      </div>

      <Button variant="outline" className="w-full" asChild>
        <Link href="/register">Create an account</Link>
      </Button>

      <p className="mt-6 rounded-lg border border-dashed bg-muted/20 p-3 text-center text-xs text-muted-foreground">
        UI preview: authentication, sessions, and Argon2id password checks are
        implemented in a later phase.
      </p>
    </div>
  );
}
