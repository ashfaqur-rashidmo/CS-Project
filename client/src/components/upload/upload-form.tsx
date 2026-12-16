"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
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
import { PasswordInput } from "@/components/auth/password-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { encryptFileForUpload } from "@/lib/crypto-algo/vault";
import { uploadEncryptedFile } from "@/lib/files-api";
import { formatFileSize } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/api";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;

type UploadStatus = "idle" | "encrypting" | "uploading" | "complete" | "error";

export function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [vaultPassword, setVaultPassword] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function resetProgress() {
    setProgress(0);
    setStatusText("");
    setErrorMessage(null);
  }

  function selectFile(selectedFile: File | undefined) {
    if (!selectedFile) return;

    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      toast.error("File is too large", {
        description: "Maximum file size is 50 MB.",
      });
      return;
    }

    setFile(selectedFile);
    setStatus("idle");
    resetProgress();
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    selectFile(event.target.files?.[0]);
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
    resetProgress();
  }

  async function startUpload() {
    if (!file) return;
    if (!vaultPassword) {
      setErrorMessage("Vault password is required to encrypt this file.");
      return;
    }

    setErrorMessage(null);
    setStatus("encrypting");
    setProgress(10);
    setStatusText("Encrypting file in your browser...");

    try {
      // 1) Encrypt locally (plaintext never leaves browser).
      const encrypted = await encryptFileForUpload(file, vaultPassword);
      setProgress(35);
      setStatusText("Uploading encrypted file...");

      // 2) Upload encrypted bytes + metadata.
      setStatus("uploading");
      await uploadEncryptedFile({
        ciphertext: encrypted.ciphertext,
        originalName: encrypted.originalName,
        mimeType: encrypted.mimeType,
        sizeBytes: encrypted.sizeBytes,
        iv: encrypted.iv,
        salt: encrypted.salt,
        wrappedDek: encrypted.wrappedDek,
        wrapIv: encrypted.wrapIv,
        kdfAlgorithm: encrypted.kdfAlgorithm,
        kdfMemoryCost: encrypted.kdfMemoryCost,
        kdfTimeCost: encrypted.kdfTimeCost,
        kdfParallelism: encrypted.kdfParallelism,
        kdfHashLength: encrypted.kdfHashLength,
        encryptionAlgorithm: encrypted.encryptionAlgorithm,
        onUploadProgress: (percent) => {
          // Map upload progress into 35..100 range.
          const mapped = 35 + Math.round((percent / 100) * 65);
          setProgress(Math.min(99, Math.max(35, mapped)));
        },
      });

      setProgress(100);
      setStatus("complete");
      setStatusText("Encrypted file stored successfully.");
      setVaultPassword(""); // do not keep password longer than needed
      toast.success("File uploaded", {
        description: "Encrypted file was stored successfully.",
      });
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Upload failed.";
      setStatus("error");
      setErrorMessage(message);
      setStatusText("Upload failed.");
      toast.error("Upload failed", { description: message });
    }
  }

  const isBusy = status === "encrypting" || status === "uploading";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload a file</CardTitle>
        <p className="text-sm text-muted-foreground">
          Select a file, encrypt it in your browser, then upload the encrypted data.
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
          disabled={isBusy}
          className={cn(
            "flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-60",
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
                  {file.type || "Unknown file type"} · {formatFileSize(file.size)}
                </p>
              </div>
              {!isBusy && (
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

            <div className="mt-4 space-y-2">
              <Label htmlFor="vault-password">Vault password</Label>
              <PasswordInput
                id="vault-password"
                value={vaultPassword}
                onChange={(e) => setVaultPassword(e.target.value)}
                placeholder="Enter vault password to encrypt"
                autoComplete="off"
                disabled={isBusy}
              />
              <p className="text-[11px] text-muted-foreground">
                This password is used to derive an encryption key in your browser. It is not stored.
              </p>
            </div>

            {(status !== "idle" || errorMessage) && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">
                    {status === "complete"
                      ? "Upload complete"
                      : status === "error"
                        ? "Error"
                        : statusText || "Working..."}
                  </span>
                  <span className="text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}

            {errorMessage && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p>{errorMessage}</p>
              </div>
            )}

            {status === "complete" && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-success/30 bg-success/5 p-3 text-sm text-success">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <p>Encrypted file was stored successfully.</p>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {(status === "idle" || status === "error") && (
                <Button onClick={startUpload} disabled={!vaultPassword}>
                  <Upload />
                  {status === "error" ? "Try again" : "Encrypt & upload"}
                </Button>
              )}

              {isBusy && (
                <Button disabled>
                  <Loader2 className="animate-spin" />
                  {status === "encrypting" ? "Encrypting..." : "Uploading..."}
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
            <span className="font-medium text-foreground">Real encryption:</span>{" "}
            the file is encrypted with AES-256-GCM in your browser before upload. The server stores only encrypted data.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function UploadGuidance() {
  const steps = [
    {
      title: "Select your file",
      description: "Choose a real file from your device.",
    },
    {
      title: "Encrypt in the browser",
      description: "A random AES-256-GCM key encrypts the file bytes locally.",
    },
    {
      title: "Upload only ciphertext",
      description: "The server stores encrypted bytes and metadata, never plaintext.",
    },
  ];

  const checks = [
    "AES-256-GCM encryption happens in the browser",
    "A unique random IV is generated for each encryption",
    "Encryption key is derived from vault password (Argon2id, client-side)",
    "Plaintext file bytes are never sent to the server",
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
          <Badge variant="outline">Active</Badge>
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
