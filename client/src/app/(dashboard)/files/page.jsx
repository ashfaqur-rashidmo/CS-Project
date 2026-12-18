import Link from "next/link";
import { Upload } from "lucide-react";
import { FileBrowser } from "@/components/files/file-browser";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
export const metadata = {
    title: "My Files",
};
export default function FilesPage() {
    return (<div className="space-y-6">
      <PageHeader title="My Files" description="Files are encrypted in your browser and stored as encrypted objects. Search, filter, and manage them here." actions={<Button asChild>
            <Link href="/upload">
              <Upload />
              Upload file
            </Link>
          </Button>}/>
      <FileBrowser />
    </div>);
}
