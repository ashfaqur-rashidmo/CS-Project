"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

function getPasswordStrength(password: string) {
  if (!password) {
    return {
      score: 0,
      label: "Use at least 8 characters",
      barClassName: "bg-muted",
      textClassName: "text-muted-foreground",
    };
  }

  let score = 0;

  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) {
    return {
      score,
      label: "Weak password",
      barClassName: "bg-destructive",
      textClassName: "text-destructive",
    };
  }

  if (score === 2) {
    return {
      score,
      label: "Fair password",
      barClassName: "bg-warning",
      textClassName: "text-warning",
    };
  }

  if (score === 3) {
    return {
      score,
      label: "Good password",
      barClassName: "bg-primary",
      textClassName: "text-primary",
    };
  }

  return {
    score,
    label: "Strong password",
    barClassName: "bg-success",
    textClassName: "text-success",
  };
}

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const strength = getPasswordStrength(password);
  const passwordsDoNotMatch =
    confirmPassword.length > 0 && confirmPassword !== password;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return; // prevents duplicate submissions
    }

    if (passwordsDoNotMatch) {
      toast.error("Passwords do not match");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("fullName") ?? "");
    const email = String(formData.get("email") ?? "");
    const passwordValue = String(formData.get("password") ?? "");

    setIsSubmitting(true);

    try {
      // Confirm password and terms are UI-only checks, so they are not sent.
      // The backend hashes the password with Argon2id - never the browser.
      await register({ name, email, password: passwordValue });
      toast.success("Account created successfully");
      router.replace("/dashboard");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Could not create the account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 space-y-1.5">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">
          Get started
        </p>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Create your private vault
        </h1>
        <p className="text-sm text-muted-foreground">
          Set up your account first. Encryption keys are generated in your
          browser afterwards.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="fullName">Full name</Label>
          <Input
            id="fullName"
            name="fullName"
            autoComplete="name"
            placeholder="Alex Morgan"
            required
          />
        </div>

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
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="Create a strong password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            maxLength={128}
            required
          />
          <div className="space-y-1.5 pt-1">
            <div className="flex gap-1">
              {[1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className={cn(
                    "h-1 flex-1 rounded-full",
                    level <= strength.score ? strength.barClassName : "bg-muted"
                  )}
                />
              ))}
            </div>
            <p className={cn("text-xs", strength.textClassName)}>
              {strength.label}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat your password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            aria-invalid={passwordsDoNotMatch}
            required
          />
          {passwordsDoNotMatch && (
            <p className="text-xs text-destructive">Passwords do not match.</p>
          )}
        </div>

        <label className="flex items-start gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            name="terms"
            className="mt-0.5 size-4 rounded border-input accent-primary"
            required
          />
          <span>
            I agree to the{" "}
            <Link href="#" className="font-medium text-primary hover:underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="#" className="font-medium text-primary hover:underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : <UserPlus />}
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
