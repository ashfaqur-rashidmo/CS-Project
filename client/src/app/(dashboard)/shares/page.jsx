import { PageHeader } from "@/components/page-header";
import { SharesManager } from "@/components/shares/shares-manager";

export const metadata = {
  title: "Shared Files",
};

export default function SharesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Shared Files"
        description="Manage the files you shared: check expiry, revoke links, and retry failed emails."
      />
      <SharesManager />
    </div>
  );
}
