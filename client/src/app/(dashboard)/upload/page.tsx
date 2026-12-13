import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { UploadForm, UploadGuidance } from "@/components/upload/upload-form";

export const metadata: Metadata = {
  title: "Upload File",
};

export default function UploadPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload File"
        description="Add a new file to your vault. Encryption happens in your browser."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <UploadForm />
        </div>
        <UploadGuidance />
      </div>
    </div>
  );
}
