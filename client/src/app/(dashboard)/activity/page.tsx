import type { Metadata } from "next";
import { Download, ShieldAlert, Trash2, Upload } from "lucide-react";
import { ActivityLog } from "@/components/activity/activity-log";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { sampleActivity } from "@/lib/sample-data";

export const metadata: Metadata = {
  title: "Activity History",
};

export default function ActivityPage() {
  const uploadCount = sampleActivity.filter((item) => item.type === "upload").length;
  const downloadCount = sampleActivity.filter(
    (item) => item.type === "download"
  ).length;
  const securityCount = sampleActivity.filter((item) =>
    ["login", "key", "security"].includes(item.type)
  ).length;
  const deletionCount = sampleActivity.filter(
    (item) => item.type === "delete"
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity History"
        description="Review uploads, downloads, sign-ins, key events, and security alerts."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Uploads" value={String(uploadCount)} icon={Upload} />
        <StatCard
          title="Downloads"
          value={String(downloadCount)}
          icon={Download}
          tone="neutral"
        />
        <StatCard
          title="Security events"
          value={String(securityCount)}
          icon={ShieldAlert}
          tone="warning"
        />
        <StatCard
          title="Deletions"
          value={String(deletionCount)}
          icon={Trash2}
          tone="neutral"
        />
      </div>

      <ActivityLog activities={sampleActivity} />
    </div>
  );
}
