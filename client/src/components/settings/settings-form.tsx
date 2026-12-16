"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import {
  Bell,
  Check,
  Lock,
  Monitor,
  Moon,
  Save,
  ShieldAlert,
  Sun,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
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
    previewClassName:
      "bg-[linear-gradient(135deg,#f4f4f5_0%,#f4f4f5_50%,#18181b_50%,#18181b_100%)]",
  },
] as const;

/** All settings sections. Values are local until real settings APIs exist. */
export function SettingsForm() {
  const { theme, setTheme } = useTheme();
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [uploadAlerts, setUploadAlerts] = useState(true);
  const [weeklySummary, setWeeklySummary] = useState(false);
  const [autoLock, setAutoLock] = useState("15");
  const [requirePassword, setRequirePassword] = useState(true);

  // undefined means next-themes has not read the saved value yet.
  const activeTheme = theme ?? "system";

  function saveSettings() {
    // Honest feedback: only the theme is really persisted (by next-themes).
    toast.info("Settings are not saved yet", {
      description:
        "Only the appearance choice is stored on this device. The other preferences need a settings API.",
    });
  }

  return (
    <div className="space-y-6">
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

            return (
              <button
                key={choice.value}
                type="button"
                onClick={() => setTheme(choice.value)}
                aria-pressed={isActive}
                className={cn(
                  "rounded-xl border p-3 text-left transition-colors",
                  isActive
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "hover:border-primary/40 hover:bg-muted/40"
                )}
              >
                <span
                  className={cn(
                    "mb-3 flex h-16 items-end justify-end rounded-lg border p-2",
                    choice.previewClassName
                  )}
                >
                  {isActive && (
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" />
                    </span>
                  )}
                </span>
                <span className="flex items-center gap-1.5 text-sm font-medium">
                  <choice.icon className="size-3.5" />
                  {choice.label}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {choice.description}
                </span>
              </button>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="size-4 text-primary" />
            <CardTitle>Notifications</CardTitle>
          </div>
          <CardDescription>
            Decide which vault events should notify you.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <SettingSwitch
            id="security-alerts"
            label="Security alerts"
            description="New sign-ins, failed attempts, and suspicious activity."
            checked={securityAlerts}
            onCheckedChange={setSecurityAlerts}
          />
          <SettingSwitch
            id="upload-alerts"
            label="Upload notifications"
            description="Tell me when a file finishes uploading."
            checked={uploadAlerts}
            onCheckedChange={setUploadAlerts}
          />
          <SettingSwitch
            id="weekly-summary"
            label="Weekly summary"
            description="A short email about vault storage and activity."
            checked={weeklySummary}
            onCheckedChange={setWeeklySummary}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="size-4 text-primary" />
            <CardTitle>Security preferences</CardTitle>
          </div>
          <CardDescription>
            Control how long your vault stays unlocked.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Label htmlFor="auto-lock">Auto-lock vault after</Label>
              <p className="text-xs text-muted-foreground">
                Ask for your password after this period of inactivity.
              </p>
            </div>
            <Select value={autoLock} onValueChange={setAutoLock}>
              <SelectTrigger id="auto-lock" className="w-[170px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 minutes</SelectItem>
                <SelectItem value="15">15 minutes</SelectItem>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="never">Never</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <SettingSwitch
            id="require-password"
            label="Require password to download"
            description="Ask for your password before decrypting a file."
            checked={requirePassword}
            onCheckedChange={setRequirePassword}
          />

          <div className="flex items-start gap-2 rounded-lg border border-dashed bg-muted/20 p-3 text-xs text-muted-foreground">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" />
            <p>
              Security preferences are a UI preview. They will be enforced by
              the authentication and session system later.
            </p>
          </div>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button onClick={saveSettings}>
            <Save />
            Save preferences
          </Button>
        </CardFooter>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-destructive">Danger zone</CardTitle>
          <CardDescription>
            These actions permanently affect your account and vault.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Delete account</p>
            <p className="text-xs text-muted-foreground">
              Remove your account, metadata, and every encrypted file.
            </p>
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 />
                Delete account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. All files and keys would be
                  removed. This is a UI preview, so nothing is deleted.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() =>
                    toast.error("Account deletion is disabled in the preview")
                  }
                >
                  Yes, delete everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}

function SettingSwitch({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-0.5">
        <Label htmlFor={id}>{label}</Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="mt-1 shrink-0"
      />
    </div>
  );
}
