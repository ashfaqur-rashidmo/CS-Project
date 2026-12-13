import {
  FileSignature,
  Fingerprint,
  FolderLock,
  History,
  KeyRound,
  Lock,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeading } from "./section-heading";

const features = [
  {
    title: "Client-side encryption",
    description:
      "Files are encrypted with AES-256-GCM in your browser before any bytes are uploaded.",
    icon: Lock,
  },
  {
    title: "Private by default",
    description:
      "Your RSA private keys are generated locally and never sent to the Express server.",
    icon: KeyRound,
  },
  {
    title: "Tamper detection",
    description:
      "A SHA3-256 digest acts as a fingerprint, so even a one-byte change is visible.",
    icon: Fingerprint,
  },
  {
    title: "Signed uploads",
    description:
      "Every file is signed with RSA-PSS, proving it came from your private key.",
    icon: FileSignature,
  },
  {
    title: "Organized file manager",
    description:
      "Search, filter, and manage every file from one clean dashboard.",
    icon: FolderLock,
  },
  {
    title: "Full audit trail",
    description:
      "Review uploads, downloads, key events, and security alerts in one place.",
    icon: History,
  },
];

/** Feature cards section on the landing page. */
export function FeatureGrid() {
  return (
    <section
      id="features"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8"
    >
      <SectionHeading
        eyebrow="Built for privacy"
        title="Everything you expect from a vault, with none of the trust required."
        description="The browser does the sensitive work. The server only stores data it cannot read."
      />

      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <Card
            key={feature.title}
            className="transition-colors hover:border-primary/30"
          >
            <CardContent className="space-y-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <feature.icon className="size-5" />
              </span>
              <h3 className="font-medium">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
