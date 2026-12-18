import { FlaskConical, FolderLock, KeyRound, Link2, Lock, ShieldCheck, } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeading } from "./section-heading";
const features = [
    {
        title: "Browser-side encryption",
        description: "Files are encrypted with AES-256-GCM in your browser before any bytes are uploaded.",
        icon: Lock,
    },
    {
        title: "Argon2id passwords",
        description: "Account passwords are stored as salted Argon2id hashes, never as plaintext.",
        icon: KeyRound,
    },
    {
        title: "Encrypted GridFS storage",
        description: "Only ciphertext and wrapped keys reach the server, where encrypted file data is stored in GridFS.",
        icon: FolderLock,
    },
    {
        title: "Expiring, revocable shares",
        description: "Share files with an email address and an expiring link, then revoke access whenever you need to.",
        icon: Link2,
    },
    {
        title: "Cryptography demonstrations",
        description: "Explore RSA-OAEP encryption and Diffie-Hellman key exchange in the Security Center.",
        icon: FlaskConical,
    },
    {
        title: "Authenticated sessions",
        description: "Sign in to upload, list, download, and delete your own encrypted files.",
        icon: ShieldCheck,
    },
];
/** Feature cards section on the landing page. */
export function FeatureGrid() {
    return (<section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Built for privacy" title="Everything you expect from a vault, with none of the trust required." description="Files are encrypted before upload; the server stores ciphertext it cannot read."/>

      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (<Card key={feature.title} className="transition-colors hover:border-primary/30">
            <CardContent className="space-y-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <feature.icon className="size-5"/>
              </span>
              <h3 className="font-medium">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </CardContent>
          </Card>))}
      </div>
    </section>);
}
