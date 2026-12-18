import { PageHeader } from "@/components/page-header";
import { SharesManager } from "@/components/shares/shares-manager";

export const metadata = {
  title: "Shared Links",
};

export default function SharesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Shared Links"
        description="Manage the encrypted files you shared by email: revoke links or retry a failed email."
      />
      <SharesManager />
    </div>
  );
}
