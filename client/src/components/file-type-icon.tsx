import {
  File,
  FileArchive,
  FileAudio,
  FileCode,
  FileImage,
  FileText,
  FileVideo,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { FileCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export const fileCategoryLabels: Record<FileCategory, string> = {
  document: "Document",
  image: "Image",
  video: "Video",
  audio: "Audio",
  archive: "Archive",
  code: "Code",
  other: "Other",
};

const categoryStyles: Record<
  FileCategory,
  { icon: LucideIcon; iconClassName: string; backgroundClassName: string }
> = {
  document: {
    icon: FileText,
    iconClassName: "text-indigo-600 dark:text-indigo-300",
    backgroundClassName: "bg-indigo-500/10",
  },
  image: {
    icon: FileImage,
    iconClassName: "text-emerald-600 dark:text-emerald-300",
    backgroundClassName: "bg-emerald-500/10",
  },
  video: {
    icon: FileVideo,
    iconClassName: "text-rose-600 dark:text-rose-300",
    backgroundClassName: "bg-rose-500/10",
  },
  audio: {
    icon: FileAudio,
    iconClassName: "text-amber-600 dark:text-amber-300",
    backgroundClassName: "bg-amber-500/10",
  },
  archive: {
    icon: FileArchive,
    iconClassName: "text-violet-600 dark:text-violet-300",
    backgroundClassName: "bg-violet-500/10",
  },
  code: {
    icon: FileCode,
    iconClassName: "text-sky-600 dark:text-sky-300",
    backgroundClassName: "bg-sky-500/10",
  },
  other: {
    icon: File,
    iconClassName: "text-muted-foreground",
    backgroundClassName: "bg-muted",
  },
};

type FileTypeIconProps = {
  category: FileCategory;
  className?: string;
};

/** Rounded icon that represents a file category. */
export function FileTypeIcon({ category, className }: FileTypeIconProps) {
  const style = categoryStyles[category];

  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg",
        style.backgroundClassName,
        className
      )}
    >
      <style.icon className={cn("size-5", style.iconClassName)} />
    </span>
  );
}
