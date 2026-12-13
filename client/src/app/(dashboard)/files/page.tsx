import type { Metadata } from "next";
import Link from "next/link";
import { Upload } from "lucide-react";
import { FileBrowser } from "@/components/files/file-browser";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { sampleFiles } from "@/lib/sample-data";

export const metadata: Metadata = {
  title: "My Files",
};

export default function FilesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="My Files"
        description="Search, filter, and manage the encrypted files in your vault."
        actions={
          <Button asChild>
            <Link href="/upload">
              <Upload />
              Upload file
            </Link>
          </Button>
        }
      />
      <FileBrowser files={sampleFiles} />
    </div>
  );
}
