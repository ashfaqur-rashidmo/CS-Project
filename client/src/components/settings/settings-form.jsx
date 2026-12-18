"use client";
import Link from "next/link";
import { useTheme } from "@/components/theme-provider";
import { Check, Monitor, Moon, ShieldAlert, ShieldCheck, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
const themeChoices = [
    {
        value: "light",
        label: "Light",
        description: "Bright and clean",
        icon: Sun,
        previewClassName: "bg-zinc-100",
    },
    {
        value: "dark",
        label: "Dark",
        description: "Easy on the eyes",
        icon: Moon,
        previewClassName: "bg-zinc-900",
    },
    {
        value: "system",
        label: "System",
        description: "Match your device",
        icon: Monitor,
        previewClassName: "bg-[linear-gradient(135deg,#f4f4f5_0%,#f4f4f5_50%,#18181b_50%,#18181b_100%)]",
    },
];
/** Settings that are actually functional in this deployment. */
export function SettingsForm() {
    const { theme, setTheme } = useTheme();
    const activeTheme = theme;
    return (<div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Choose how SecureVault looks on this device.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          {themeChoices.map((choice) => {
            const isActive = activeTheme === choice.value;
            return (<button key={choice.value} type="button" onClick={() => setTheme(choice.value)} aria-pressed={isActive} className={cn("rounded-xl border p-3 text-left transition-colors", isActive
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "hover:border-primary/40 hover:bg-muted/40")}>
                <span className={cn("mb-3 flex h-16 items-end justify-end rounded-lg border p-2", choice.previewClassName)}>
                  {isActive && (<span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3"/>
                    </span>)}
                </span>
                <span className="flex items-center gap-1.5 text-sm font-medium">
                  <choice.icon className="size-3.5"/>
                  {choice.label}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {choice.description}
                </span>
              </button>);
        })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary"/>
            <CardTitle>Security</CardTitle>
          </div>
          <CardDescription>
            Explore the cryptographic design and browser-side demos.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/security">Security Center</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/security/rsa">RSA</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/security/dh">Diffie-Hellman</Link>
            </Button>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-dashed bg-muted/20 p-3 text-xs text-muted-foreground">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning"/>
            <p>Password, 2FA, and account deletion are not available in this deployment.</p>
          </div>
        </CardContent>
      </Card>
    </div>);
}
