import { PageHeader } from "@/components/page-header";
import { UploadForm, UploadGuidance } from "@/components/upload/upload-form";
export const metadata = {
    title: "Upload File",
};
export default function UploadPage() {
    return (<div className="space-y-6">
      <PageHeader title="Upload File" description="Your file is encrypted in your browser before it is uploaded. The server stores encrypted file data."/>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <UploadForm />
        </div>
        <UploadGuidance />
      </div>
    </div>);
}
