import { Activity } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
export const metadata = {
    title: "Activity History",
};
// There is no activity-log API yet, so the page shows an honest empty state
// instead of invented events.
export default function ActivityPage() {
    return (<div className="space-y-6">
      <PageHeader title="Activity History" description="Vault events will be listed here once the backend records them."/>

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Activity className="size-6"/>
          </span>
          <div className="flex items-center gap-2">
            <h2 className="font-medium">Activity history is not available yet</h2>
            <Badge variant="outline">Unavailable</Badge>
          </div>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Uploads, downloads, shares, revocations, and account events will appear here when the backend records them.
          </p>
        </CardContent>
      </Card>
    </div>);
}
