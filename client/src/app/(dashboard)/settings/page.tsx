import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { SettingsForm } from "@/components/settings/settings-form";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Control appearance, notifications, and vault security preferences."
      />
      <div className="max-w-3xl">
        <SettingsForm />
      </div>
    </div>
  );
}
