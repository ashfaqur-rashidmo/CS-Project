"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { sampleUser } from "@/lib/sample-data";

/** Personal details form. It is visual only until the auth API exists. */
export function ProfileForm() {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    toast.info("Profile preview", {
      description: "Saving profile changes will use the backend in a later phase.",
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal information</CardTitle>
        <CardDescription>
          This information will be stored in your MongoDB user record.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Full name</Label>
            <Input id="fullName" defaultValue={sampleUser.name} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="username">Username</Label>
            <Input id="username" defaultValue="alexmorgan" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              defaultValue={sampleUser.email}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="timezone">Timezone</Label>
            <Input id="timezone" defaultValue="UTC+02:00 · Central Europe" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="language">Language</Label>
            <Input id="language" defaultValue="English" />
          </div>
        </CardContent>
        <CardFooter className="mt-6 justify-end border-t">
          <Button type="submit">Save changes</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
