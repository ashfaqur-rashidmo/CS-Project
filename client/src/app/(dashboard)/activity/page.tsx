import type { Metadata } from "next";
import { Activity } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Activity History",
};

// There is no activity-log API yet, so the page shows an honest empty state
// instead of invented events.
export default function ActivityPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity History"
        description="Review uploads, downloads, sign-ins, key events, and security alerts."
      />

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Activity className="size-6" />
          </span>
          <h2 className="font-medium">No activity recorded yet</h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Uploads, downloads, sign-ins, and security events will appear here
            once the backend records them.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
