import {
  Download,
  KeyRound,
  LogIn,
  ShieldAlert,
  Trash2,
  Upload,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ActivityType } from "@/lib/types";
import { cn } from "@/lib/utils";

const activityStyles: Record<
  ActivityType,
  { icon: LucideIcon; iconClassName: string; backgroundClassName: string }
> = {
  upload: {
    icon: Upload,
    iconClassName: "text-emerald-600 dark:text-emerald-300",
    backgroundClassName: "bg-emerald-500/10",
  },
  download: {
    icon: Download,
    iconClassName: "text-indigo-600 dark:text-indigo-300",
    backgroundClassName: "bg-indigo-500/10",
  },
  delete: {
    icon: Trash2,
    iconClassName: "text-rose-600 dark:text-rose-300",
    backgroundClassName: "bg-rose-500/10",
  },
  login: {
    icon: LogIn,
    iconClassName: "text-sky-600 dark:text-sky-300",
    backgroundClassName: "bg-sky-500/10",
  },
  key: {
    icon: KeyRound,
    iconClassName: "text-violet-600 dark:text-violet-300",
    backgroundClassName: "bg-violet-500/10",
  },
  security: {
    icon: ShieldAlert,
    iconClassName: "text-amber-600 dark:text-amber-300",
    backgroundClassName: "bg-amber-500/10",
  },
};

export const activityTypeLabels: Record<ActivityType, string> = {
  upload: "Upload",
  download: "Download",
  delete: "Deletion",
  login: "Sign-in",
  key: "Key",
  security: "Security",
};

type ActivityIconProps = {
  type: ActivityType;
  className?: string;
};

/** Colored icon bubble for an activity event. */
export function ActivityIcon({ type, className }: ActivityIconProps) {
  const style = activityStyles[type];

  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full",
        style.backgroundClassName,
        className
      )}
    >
      <style.icon className={cn("size-4", style.iconClassName)} />
    </span>
  );
}
