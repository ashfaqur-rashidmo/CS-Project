"use client";

import { useMemo, useState } from "react";
import { Inbox } from "lucide-react";
import { toast } from "sonner";
import {
  ActivityIcon,
  activityTypeLabels,
} from "@/components/activity-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ActivityItem, ActivityType } from "@/lib/types";

type ActivityFilter = "all" | "upload" | "download" | "security" | "delete";

const filterLabels: { value: ActivityFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "upload", label: "Uploads" },
  { value: "download", label: "Downloads" },
  { value: "security", label: "Security" },
  { value: "delete", label: "Deletions" },
];

const securityTypes: ActivityType[] = ["login", "key", "security"];

function matchesFilter(item: ActivityItem, filter: ActivityFilter) {
  if (filter === "all") {
    return true;
  }

  if (filter === "security") {
    return securityTypes.includes(item.type);
  }

  return item.type === filter;
}

function ActivityRows({ items }: { items: ActivityItem[] }) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
        <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Inbox className="size-6" />
        </span>
        <p className="font-medium">No events in this category</p>
        <p className="mt-1 text-sm text-muted-foreground">
          New activity will appear here as you use the vault.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3 px-4 py-4 sm:px-6">
          <ActivityIcon type={item.type} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium">{item.title}</p>
              <Badge variant="secondary">
                {activityTypeLabels[item.type]}
              </Badge>
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {item.description}
            </p>
            <p className="mt-1 text-xs text-muted-foreground/80">
              {item.timestamp} · {item.device}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Filterable activity timeline. */
export function ActivityLog({ activities }: { activities: ActivityItem[] }) {
  const [filter, setFilter] = useState<ActivityFilter>("all");

  const filteredActivities = useMemo(
    () => activities.filter((item) => matchesFilter(item, filter)),
    [activities, filter]
  );

  return (
    <Tabs value={filter} onValueChange={(value) => setFilter(value as ActivityFilter)}>
      <Card>
        <CardHeader className="gap-4 border-b">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Activity timeline</CardTitle>
              <p className="text-sm text-muted-foreground">
                Sample events for layout review.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                toast.info("Export preview", {
                  description: "Activity export will be enabled after backend integration.",
                })
              }
            >
              Export log
            </Button>
          </div>

          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 bg-transparent p-0">
            {filterLabels.map((item) => {
              const count = activities.filter((activity) =>
                matchesFilter(activity, item.value)
              ).length;

              return (
                <TabsTrigger
                  key={item.value}
                  value={item.value}
                  className="data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground"
                >
                  {item.label}
                  <span className="ml-1 text-[10px] text-muted-foreground">
                    {count}
                  </span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </CardHeader>
        <CardContent className="px-0">
          {filterLabels.map((item) => (
            <TabsContent key={item.value} value={item.value} className="mt-0">
              <ActivityRows
                items={filteredActivities.filter((activity) =>
                  matchesFilter(activity, item.value)
                )}
              />
            </TabsContent>
          ))}
        </CardContent>
      </Card>
    </Tabs>
  );
}
