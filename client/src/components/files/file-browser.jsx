"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Download, Grid2X2, List, Loader2, Lock, Search, SearchX, Share2, Trash2, } from "lucide-react";
import { toast } from "sonner";
import { FileTypeIcon, fileCategoryLabels, } from "@/components/file-type-icon";
import { PasswordInput } from "@/components/auth/password-input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/ui/table";
import { ApiError } from "@/lib/api";
import { decryptDownloadedFile } from "@/lib/crypto-algo/vault";
import { triggerBrowserDownload } from "@/lib/download";
import { deleteFile, downloadEncryptedFileBlob, listFiles, } from "@/lib/files-api";
import { formatFileSize } from "@/lib/format";
import { ShareDialog } from "./share-dialog";
const categoryOptions = Object.entries(fileCategoryLabels);
function categoryFromMimeType(mimeType, name) {
    const lowerName = name.toLowerCase();
    const mime = (mimeType || "").toLowerCase();
    if (mime.startsWith("image/"))
        return "image";
    if (mime.startsWith("video/"))
        return "video";
    if (mime.startsWith("audio/"))
        return "audio";
    if (mime.includes("pdf") || mime.includes("word") || mime.includes("document") || mime.includes("text") || mime.includes("spreadsheet") || mime.includes("presentation"))
        return "document";
    if (mime.includes("zip") || mime.includes("rar") || mime.includes("7z") || mime.includes("tar") || mime.includes("gzip"))
        return "archive";
    if (mime.includes("javascript") || mime.includes("json") || mime.includes("xml") || mime.includes("html") || mime.includes("css"))
        return "code";
    const ext = lowerName.split(".").pop() || "";
    if (["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp"].includes(ext))
        return "image";
    if (["mp4", "mov", "avi", "mkv", "webm"].includes(ext))
        return "video";
    if (["mp3", "wav", "ogg", "m4a", "flac"].includes(ext))
        return "audio";
    if (["pdf", "doc", "docx", "txt", "md", "rtf", "xls", "xlsx", "ppt", "pptx", "csv"].includes(ext))
        return "document";
    if (["zip", "rar", "7z", "tar", "gz"].includes(ext))
        return "archive";
    if (["js", "ts", "tsx", "jsx", "py", "java", "c", "cpp", "cs", "sql", "json", "xml", "html", "css", "sh"].includes(ext))
        return "code";
    return "other";
}
function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime()))
        return value;
    return date.toLocaleString();
}
function dateValue(value) {
    const time = new Date(value).getTime();
    return Number.isFinite(time) ? time : 0;
}
export function FileBrowser() {
    const [files, setFiles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [category, setCategory] = useState("all");
    const [sortBy, setSortBy] = useState("newest");
    const [viewMode, setViewMode] = useState("grid");
    const [fileToDelete, setFileToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [fileToDownload, setFileToDownload] = useState(null);
    const [fileToShare, setFileToShare] = useState(null);
    const [vaultPassword, setVaultPassword] = useState("");
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadError, setDownloadError] = useState(null);
    const loadFiles = useCallback(async () => {
        setIsLoading(true);
        setLoadError(null);
        try {
            const data = await listFiles();
            setFiles(data);
        }
        catch (error) {
            const message = error instanceof ApiError ? error.message : "Could not load files.";
            setLoadError(message);
        }
        finally {
            setIsLoading(false);
        }
    }, []);
    useEffect(() => {
        let cancelled = false;
        async function loadInitialFiles() {
            try {
                const data = await listFiles();
                if (!cancelled)
                    setFiles(data);
            }
            catch (error) {
                const message = error instanceof ApiError ? error.message : "Could not load files.";
                if (!cancelled)
                    setLoadError(message);
            }
            finally {
                if (!cancelled)
                    setIsLoading(false);
            }
        }
        void loadInitialFiles();
        return () => {
            cancelled = true;
        };
    }, []);
    const filteredFiles = useMemo(() => {
        const normalizedSearch = searchTerm.trim().toLowerCase();
        const matching = files.filter((file) => {
            const matchesSearch = normalizedSearch === "" ||
                file.originalName.toLowerCase().includes(normalizedSearch);
            const cat = categoryFromMimeType(file.mimeType, file.originalName);
            const matchesCategory = category === "all" || cat === category;
            return matchesSearch && matchesCategory;
        });
        // One sorted list feeds both the grid and the table view.
        return matching.sort((a, b) => {
            switch (sortBy) {
                case "oldest":
                    return dateValue(a.createdAt) - dateValue(b.createdAt);
                case "name":
                    return a.originalName.localeCompare(b.originalName);
                case "largest":
                    return (b.sizeBytes ?? 0) - (a.sizeBytes ?? 0);
                case "newest":
                default:
                    return dateValue(b.createdAt) - dateValue(a.createdAt);
            }
        });
    }, [files, searchTerm, category, sortBy]);
    async function confirmDelete() {
        if (!fileToDelete)
            return;
        setIsDeleting(true);
        try {
            await deleteFile(fileToDelete.id);
            setFiles((current) => current.filter((f) => f.id !== fileToDelete.id));
            toast.success("File deleted", { description: `${fileToDelete.originalName} was removed.` });
            setFileToDelete(null);
        }
        catch (error) {
            const message = error instanceof ApiError ? error.message : "Could not delete file.";
            toast.error("Delete failed", { description: message });
        }
        finally {
            setIsDeleting(false);
        }
    }
    function openDownloadDialog(file) {
        setFileToDownload(file);
        setVaultPassword("");
        setDownloadError(null);
    }
    async function handleDownloadDecrypt() {
        if (!fileToDownload)
            return;
        if (!vaultPassword) {
            setDownloadError("Vault password is required.");
            return;
        }
        setIsDownloading(true);
        setDownloadError(null);
        try {
            // 1) Retrieve encrypted bytes.
            const blob = await downloadEncryptedFileBlob(fileToDownload.id);
            const ciphertext = new Uint8Array(await blob.arrayBuffer());
            // 2) Decrypt locally using stored metadata + vault password.
            const decrypted = await decryptDownloadedFile({
                ciphertext,
                metadata: {
                    iv: fileToDownload.iv,
                    salt: fileToDownload.salt,
                    wrappedDek: fileToDownload.wrappedDek,
                    wrapIv: fileToDownload.wrapIv,
                    kdfAlgorithm: fileToDownload.kdfAlgorithm,
                    kdfMemoryCost: fileToDownload.kdfMemoryCost,
                    kdfTimeCost: fileToDownload.kdfTimeCost,
                    kdfParallelism: fileToDownload.kdfParallelism,
                    kdfHashLength: fileToDownload.kdfHashLength,
                    encryptionAlgorithm: fileToDownload.encryptionAlgorithm,
                    originalName: fileToDownload.originalName,
                    mimeType: fileToDownload.mimeType,
                },
                vaultPassword,
            });
            // 3) Trigger real browser download only after successful decryption.
            triggerBrowserDownload(decrypted.bytes, decrypted.fileName, decrypted.mimeType);
            toast.success("File decrypted and downloaded", {
                description: decrypted.fileName,
            });
            setFileToDownload(null);
            setVaultPassword("");
        }
        catch (error) {
            const message = error instanceof ApiError
                ? error.message
                : error instanceof Error
                    ? error.message
                    : "Could not download file.";
            setDownloadError(message);
        }
        finally {
            setIsDownloading(false);
        }
    }
    if (isLoading) {
        return (<div className="flex items-center justify-center rounded-xl border bg-card px-6 py-16 text-muted-foreground">
        <Loader2 className="mr-2 size-5 animate-spin"/>
        <span>Loading files...</span>
      </div>);
    }
    if (loadError) {
        return (<div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6">
        <div className="flex items-start gap-2 text-destructive">
          <AlertTriangle className="mt-0.5 size-4 shrink-0"/>
          <div>
            <p className="font-medium">Could not load files</p>
            <p className="mt-1 text-sm">{loadError}</p>
          </div>
        </div>
        <Button variant="outline" className="mt-4" onClick={() => void loadFiles()}>
          Try again
        </Button>
      </div>);
    }
    return (<div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"/>
          <Input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search files by name..." className="pl-9" aria-label="Search files"/>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={category} onValueChange={(value) => setCategory(value)}>
            <SelectTrigger className="w-[150px]" aria-label="Filter by file type">
              <SelectValue placeholder="File type"/>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {categoryOptions.map(([value, label]) => (<SelectItem key={value} value={value}>
                  {label}
                </SelectItem>))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(value) => setSortBy(value)}>
            <SelectTrigger className="w-[150px]" aria-label="Sort files">
              <SelectValue placeholder="Sort by"/>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="name">Name A–Z</SelectItem>
              <SelectItem value="largest">Largest first</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-0.5 rounded-lg border p-0.5">
            <Button variant={viewMode === "grid" ? "secondary" : "ghost"} size="icon-sm" onClick={() => setViewMode("grid")} aria-label="Grid view" aria-pressed={viewMode === "grid"}>
              <Grid2X2 />
            </Button>
            <Button variant={viewMode === "list" ? "secondary" : "ghost"} size="icon-sm" onClick={() => setViewMode("list")} aria-label="List view" aria-pressed={viewMode === "list"}>
              <List />
            </Button>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Showing {filteredFiles.length} of {files.length} files
      </p>

      {filteredFiles.length === 0 ? (<div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-16 text-center">
          <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <SearchX className="size-6"/>
          </span>
          <h2 className="font-medium">
            {files.length === 0 ? "No files yet" : "No files found"}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {files.length === 0
                ? "Upload a file to encrypt and store it in your vault."
                : "Try a different search term or file type filter."}
          </p>
          {files.length > 0 && (<Button variant="outline" className="mt-4" onClick={() => {
                    setSearchTerm("");
                    setCategory("all");
                }}>
              Clear filters
            </Button>)}
        </div>) : viewMode === "grid" ? (<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredFiles.map((file) => {
                const cat = categoryFromMimeType(file.mimeType, file.originalName);
                return (<Card key={file.id} size="sm" className="transition-shadow hover:shadow-md">
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <FileTypeIcon category={cat}/>
                    <div className="flex items-center gap-0.5">
                      <Button variant="ghost" size="icon-sm" aria-label={`Share ${file.originalName}`} onClick={() => setFileToShare(file)}>
                        <Share2 />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label={`Download & decrypt ${file.originalName}`} onClick={() => openDownloadDialog(file)}>
                        <Download />
                      </Button>
                      <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-destructive" aria-label={`Delete ${file.originalName}`} onClick={() => setFileToDelete(file)}>
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <p className="truncate text-sm font-medium" title={file.originalName}>
                      {file.originalName}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatFileSize(file.sizeBytes)} · {formatDate(file.createdAt)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {file.mimeType || "application/octet-stream"}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary">{fileCategoryLabels[cat]}</Badge>
                    <Badge variant="outline" className="text-success">
                      <Lock />
                      {file.encryptionAlgorithm || "AES-256-GCM"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>);
            })}
        </div>) : (<div className="overflow-hidden rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Uploaded</TableHead>
                <TableHead>Encryption</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFiles.map((file) => {
                const cat = categoryFromMimeType(file.mimeType, file.originalName);
                return (<TableRow key={file.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <FileTypeIcon category={cat} className="size-8"/>
                        <div className="min-w-0">
                          <p className="max-w-[260px] truncate font-medium" title={file.originalName}>
                            {file.originalName}
                          </p>
                          <p className="text-[11px] text-muted-foreground">{file.mimeType || "application/octet-stream"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{fileCategoryLabels[cat]}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatFileSize(file.sizeBytes)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(file.createdAt)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-success">
                        <Lock />
                        {file.encryptionAlgorithm || "AES-256-GCM"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon-sm" aria-label={`Share ${file.originalName}`} onClick={() => setFileToShare(file)}>
                          <Share2 />
                        </Button>
                        <Button variant="ghost" size="icon-sm" aria-label={`Download & decrypt ${file.originalName}`} onClick={() => openDownloadDialog(file)}>
                          <Download />
                        </Button>
                        <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-destructive" aria-label={`Delete ${file.originalName}`} onClick={() => setFileToDelete(file)}>
                          <Trash2 />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>);
            })}
            </TableBody>
          </Table>
        </div>)}

      {/* Delete confirmation */}
      <AlertDialog open={fileToDelete !== null} onOpenChange={(open) => {
            if (!open && !isDeleting)
                setFileToDelete(null);
        }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this file?</AlertDialogTitle>
            <AlertDialogDescription>
              {fileToDelete?.originalName} will be permanently removed from your vault.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={(e) => {
            e.preventDefault();
            void confirmDelete();
        }} disabled={isDeleting}>
              {isDeleting ? <Loader2 className="animate-spin"/> : null}
              Delete file
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Download + decrypt dialog */}
      <Dialog open={fileToDownload !== null} onOpenChange={(open) => {
            if (!open && !isDownloading) {
                setFileToDownload(null);
                setVaultPassword("");
                setDownloadError(null);
            }
        }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Download &amp; Decrypt</DialogTitle>
            <DialogDescription>
              Enter your vault password to decrypt{" "}
              <span className="font-medium text-foreground">{fileToDownload?.originalName}</span>.
              The file is decrypted locally in your browser.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="download-vault-password">Vault password</Label>
            <PasswordInput id="download-vault-password" value={vaultPassword} onChange={(e) => setVaultPassword(e.target.value)} placeholder="Enter vault password" autoComplete="off" disabled={isDownloading}/>
          </div>

          {downloadError && (<div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertTriangle className="mt-0.5 size-4 shrink-0"/>
              <p>{downloadError}</p>
            </div>)}

          <div className="flex items-start gap-2 rounded-lg border bg-muted/20 p-3 text-xs text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0"/>
            <p>If the password is wrong or the data was tampered with, decryption will fail.</p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
            setFileToDownload(null);
            setVaultPassword("");
            setDownloadError(null);
        }} disabled={isDownloading}>
              Cancel
            </Button>
            <Button onClick={() => void handleDownloadDecrypt()} disabled={isDownloading || !vaultPassword}>
              {isDownloading ? <Loader2 className="animate-spin"/> : <Download />}
              {isDownloading ? "Decrypting..." : "Download & Decrypt"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share dialog */}
      <ShareDialog file={fileToShare} open={fileToShare !== null} onOpenChange={(open) => {
        if (!open)
            setFileToShare(null);
    }} />
    </div>);
}
