"use client";

import { useMemo, useState } from "react";
import { Download, Grid2X2, List, Search, SearchX, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  FileTypeIcon,
  fileCategoryLabels,
} from "@/components/file-type-icon";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatFileSize } from "@/lib/format";
import type { FileCategory, VaultFile } from "@/lib/types";

type CategoryFilter = "all" | FileCategory;
type ViewMode = "grid" | "list";

const categoryOptions = Object.entries(fileCategoryLabels) as [
  FileCategory,
  string,
][];

function showDownloadPreview(file: VaultFile) {
  toast.info("Download preview", {
    description: `${file.name} will be decrypted in the browser once the backend is connected.`,
  });
}

function showDeleteInfo(file: VaultFile) {
  toast.error("Delete preview", {
    description: `${file.name} was not removed. File operations arrive in a later phase.`,
  });
}

/** Searchable, filterable file list with grid and table views. */
export function FileBrowser({ files }: { files: VaultFile[] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [fileToDelete, setFileToDelete] = useState<VaultFile | null>(null);

  // Filtering happens in the browser because this page currently uses
  // sample data. Later it can filter API results in the same way.
  const filteredFiles = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return files.filter((file) => {
      const matchesSearch =
        normalizedSearch === "" ||
        file.name.toLowerCase().includes(normalizedSearch);
      const matchesCategory =
        category === "all" || file.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [files, searchTerm, category]);

  function confirmDelete() {
    if (!fileToDelete) {
      return;
    }

    showDeleteInfo(fileToDelete);
    setFileToDelete(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search files by name..."
            className="pl-9"
            aria-label="Search files"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={category}
            onValueChange={(value) => setCategory(value as CategoryFilter)}
          >
            <SelectTrigger className="w-[150px]" aria-label="Filter by file type">
              <SelectValue placeholder="File type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {categoryOptions.map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-0.5 rounded-lg border p-0.5">
            <Button
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="icon-sm"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
            >
              <Grid2X2 />
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="icon-sm"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
            >
              <List />
            </Button>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Showing {filteredFiles.length} of {files.length} files
      </p>

      {filteredFiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-16 text-center">
          <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <SearchX className="size-6" />
          </span>
          <h2 className="font-medium">No files found</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Try a different search term or file type filter.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              setSearchTerm("");
              setCategory("all");
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredFiles.map((file) => (
            <Card key={file.id} size="sm" className="transition-shadow hover:shadow-md">
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <FileTypeIcon category={file.category} />
                  <div className="flex items-center gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Download ${file.name}`}
                      onClick={() => showDownloadPreview(file)}
                    >
                      <Download />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:text-destructive"
                      aria-label={`Delete ${file.name}`}
                      onClick={() => setFileToDelete(file)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
                <div>
                  <p className="truncate text-sm font-medium" title={file.name}>
                    {file.name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatFileSize(file.sizeBytes)} · {file.uploadedAt}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">
                    {fileCategoryLabels[file.category]}
                  </Badge>
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-success" />
                    Encrypted
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Uploaded</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFiles.map((file) => (
                <TableRow key={file.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <FileTypeIcon category={file.category} className="size-8" />
                      <span className="max-w-[260px] truncate font-medium" title={file.name}>
                        {file.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {fileCategoryLabels[file.category]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatFileSize(file.sizeBytes)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {file.uploadedAt}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Download ${file.name}`}
                        onClick={() => showDownloadPreview(file)}
                      >
                        <Download />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-muted-foreground hover:text-destructive"
                        aria-label={`Delete ${file.name}`}
                        onClick={() => setFileToDelete(file)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialog
        open={fileToDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setFileToDelete(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this file?</AlertDialogTitle>
            <AlertDialogDescription>
              {fileToDelete?.name} will be permanently removed from your vault.
              This is a UI preview, so nothing is deleted yet.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}>
              Delete file
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
