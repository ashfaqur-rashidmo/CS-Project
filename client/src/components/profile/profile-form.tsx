"use client";

import { useAuth } from "@/components/auth/auth-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Shows the real account fields. Editing needs a backend API that does not exist yet. */
export function ProfileForm() {
  const { user } = useAuth();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal information</CardTitle>
        <CardDescription>
          This is the data stored in your MongoDB user record.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" defaultValue={user?.name ?? ""} readOnly />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            defaultValue={user?.email ?? ""}
            readOnly
          />
        </div>
      </CardContent>
      <CardFooter className="mt-6 justify-between gap-3 border-t">
        <p className="text-xs text-muted-foreground">
          Profile editing is not connected to the backend yet.
        </p>
      </CardFooter>
    </Card>
  );
}
