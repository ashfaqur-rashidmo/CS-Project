"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  CloudUpload,
  FileUp,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatFileSize } from "@/lib/format";
import { cn } from "@/lib/utils";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;

type UploadStatus = "idle" | "uploading" | "complete";

/** Drag-and-drop picker with a simulated upload progress preview. */
export function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Advance a fake progress bar while the preview is "uploading".
  // The finishing actions run inside the timer callback, not in the
  // effect body, so React does not perform an extra render pass.
  useEffect(() => {
    if (status !== "uploading") {
      return;
    }

    let currentProgress = 0;

    const timer = setInterval(() => {
      currentProgress = Math.min(currentProgress + 8, 100);
      setProgress(currentProgress);

      if (currentProgress >= 100) {
        clearInterval(timer);
        setStatus("complete");
        toast.success("Upload preview finished", {
          description: "No file was uploaded. Encryption and storage come later.",
        });
      }
    }, 140);

    return () => clearInterval(timer);
  }, [status]);

  function selectFile(selectedFile: File | undefined) {
    if (!selectedFile) {
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      toast.error("File is too large", {
        description: "This preview accepts files up to 50 MB.",
      });
      return;
    }

    setFile(selectedFile);
    setStatus("idle");
    setProgress(0);
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    selectFile(event.target.files?.[0]);
    // Reset the input so choosing the same file again still fires onChange.
    event.target.value = "";
  }

  function handleDrop(event: React.DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files[0]);
  }

  function removeFile() {
    setFile(null);
    setStatus("idle");
    setProgress(0);
  }

  function startUpload() {
    if (!file) {
      return;
    }

    setProgress(0);
    setStatus("uploading");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload a file</CardTitle>
        <p className="text-sm text-muted-foreground">
          Select a file to preview the vault upload experience.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          onDragEnter={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border bg-muted/20 hover:border-primary/50 hover:bg-muted/40"
          )}
        >
          <span
            className={cn(
              "mb-4 flex size-14 items-center justify-center rounded-full transition-colors",
              isDragging ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
            )}
          >
            <CloudUpload className="size-7" />
          </span>
          <span className="text-sm font-medium">
            {isDragging ? "Drop your file here" : "Drag and drop your file here"}
          </span>
          <span className="mt-1 text-xs text-muted-foreground">
            or <span className="font-medium text-primary">browse your device</span>
          </span>
          <span className="mt-3 text-[11px] text-muted-foreground">
            Any file type · up to 50 MB
          </span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          className="sr-only"
          onChange={handleInputChange}
          aria-label="Choose a file to upload"
        />

        {file && (
          <div className="rounded-xl border bg-muted/20 p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileUp className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium" title={file.name}>
                  {file.name}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {file.type || "Unknown file type"} ·{" "}
                  {formatFileSize(file.size)}
                </p>
              </div>
              {status === "idle" && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={removeFile}
                  aria-label="Remove selected file"
                >
                  <X />
                </Button>
              )}
            </div>

            {status !== "idle" && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">
                    {status === "complete"
                      ? "Preview complete"
                      : "Simulating upload..."}
                  </span>
                  <span className="text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {status === "idle" && (
                <Button onClick={startUpload}>
                  <Upload />
                  Upload &amp; encrypt
                </Button>
              )}

              {status === "uploading" && (
                <Button disabled>
                  <Loader2 className="animate-spin" />
                  Working...
                </Button>
              )}

              {status === "complete" && (
                <>
                  <Button variant="outline" onClick={removeFile}>
                    <RefreshCw />
                    Upload another
                  </Button>
                  <Button variant="ghost" asChild>
                    <Link href="/files">View my files</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        )}

        <div className="flex items-start gap-2 rounded-lg border border-dashed bg-background p-3 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
          <p>
            <span className="font-medium text-foreground">Frontend preview:</span>{" "}
            no file leaves your browser yet. In the finished app, files are
            encrypted here before the ciphertext is uploaded.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

/** Right-hand instructions shown next to the upload area. */
export function UploadGuidance() {
  const steps = [
    {
      title: "Select your file",
      description: "Drag a file in or browse your device.",
    },
    {
      title: "Encrypt in the browser",
      description: "A fresh AES-256-GCM key protects the file bytes.",
    },
    {
      title: "Upload only ciphertext",
      description: "The server stores encrypted data, never plaintext.",
    },
  ];

  const checks = [
    "Unique AES-256 key for every file",
    "AES key wrapped with RSA-OAEP",
    "SHA3-256 digest for tamper detection",
    "RSA-PSS signature from your private key",
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>How it works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {steps.map((step, index) => (
            <div key={step.title} className="flex gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-medium">{step.title}</p>
                <p className="text-xs text-muted-foreground">{step.description}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Security checklist</CardTitle>
          <Badge variant="outline">Planned</Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          {checks.map((check) => (
            <div key={check} className="flex items-start gap-2 text-sm">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
              <span className="text-muted-foreground">{check}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
