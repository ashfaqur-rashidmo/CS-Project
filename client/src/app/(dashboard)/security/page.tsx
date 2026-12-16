import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  FileSignature,
  Hash,
  KeyRound,
  KeySquare,
  Laptop,
  Lock,
  Server,
  ShieldCheck,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { AlgorithmIcon } from "@/components/security/algorithm-icon";
import { DhDemo } from "@/components/security/dh-demo";
import { RsaDemo } from "@/components/security/rsa-demo";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { securityAlgorithms } from "@/lib/security-algorithms";

export const metadata: Metadata = {
  title: "Security Center",
};

const pipelineSteps = [
  {
    title: "Encrypt the file",
    detail: "AES-256-GCM with a fresh 256-bit key",
    icon: Lock,
  },
  {
    title: "Protect the key",
    detail: "RSA-OAEP wraps the AES key",
    icon: KeySquare,
  },
  {
    title: "Create the digest",
    detail: "SHA3-256 fingerprints the ciphertext",
    icon: Hash,
  },
  {
    title: "Sign the digest",
    detail: "RSA-PSS uses your private key",
    icon: FileSignature,
  },
  {
    title: "Upload ciphertext",
    detail: "Only encrypted bytes reach the server",
    icon: Server,
  },
];

export default function SecurityPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Security Center"
        description="See how each cryptographic algorithm protects your vault, and where it runs."
      />

      <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-background to-background">
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
            <ShieldCheck className="size-6" />
          </span>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-lg font-semibold">
                Security by design
              </h2>
              <Badge variant="outline">Project status view</Badge>
            </div>
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
              This page shows the vault&apos;s planned cryptographic design and the
              current implementation status. Only features that are actually
              implemented are marked as implemented.
            </p>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-semibold">
              Algorithm responsibilities
            </h2>
            <p className="text-sm text-muted-foreground">
              Each algorithm has one clear job.
            </p>
          </div>
          <Badge variant="secondary">6 algorithms</Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {securityAlgorithms.map((algorithm) => (
            <Card key={algorithm.id} size="sm" className="h-full">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <AlgorithmIcon id={algorithm.id} />
                  <Badge variant="outline">{algorithm.status}</Badge>
                </div>
                <CardDescription className="mt-2 uppercase tracking-wide">
                  {algorithm.purpose}
                </CardDescription>
                <CardTitle>{algorithm.name}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground">
                  {algorithm.description}
                </p>
              </CardContent>
              <CardFooter className="justify-between border-t bg-transparent">
                <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Runs on
                </span>
                <span className="text-xs font-medium">{algorithm.location}</span>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      <RsaDemo />

      <DhDemo />

      <Card id="pipeline">
        <CardHeader className="border-b">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Planned encryption pipeline</CardTitle>
            <Badge variant="outline">Planned design</Badge>
          </div>
          <CardDescription>
            Planned flow for a file between selection and storage (not fully implemented yet).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {pipelineSteps.map((step, index) => (
              <div
                key={step.title}
                className="relative rounded-xl border bg-muted/20 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <step.icon className="size-4" />
                  </span>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Step {index + 1}
                  </span>
                </div>
                <p className="text-sm font-medium">{step.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {step.detail}
                </p>
                {index < pipelineSteps.length - 1 && (
                  <ArrowRight className="absolute top-1/2 -right-2.5 hidden size-4 -translate-y-1/2 text-muted-foreground/60 lg:block" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Laptop className="size-4 text-primary" />
              <CardTitle>Current browser-side behavior</CardTitle>
            </div>
            <CardDescription>
              What the current implementation actually does in the browser.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <KeyOwnershipRow text="Plaintext account password is entered in the browser (not stored by frontend code)" safe />
            <KeyOwnershipRow text="Textbook RSA demo runs locally in the browser (educational only)" safe />
            <KeyOwnershipRow text="AES-256-GCM file encryption + encrypted upload" safe />
            <KeyOwnershipRow text="No real RSA-OAEP/PSS private keys are generated/stored yet" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Server className="size-4 text-primary" />
              <CardTitle>Currently stored by the server</CardTitle>
            </div>
            <CardDescription>
              Actual data stored by the current backend implementation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <KeyOwnershipRow text="User account record (name, email, createdAt)" />
            <KeyOwnershipRow text="Argon2id password hash (not plaintext password)" />
            <KeyOwnershipRow text="Session token hash + session expiry (for authentication)" />
            <KeyOwnershipRow text="No RSA public/private keys stored for vault file encryption" />
            <KeyOwnershipRow text="Wrapped AES keys + encrypted file ciphertext (GridFS)" safe />
          </CardContent>
        </Card>
      </section>

      <div className="flex items-start gap-2 rounded-xl border border-dashed bg-muted/20 p-4 text-xs text-muted-foreground">
        <KeyRound className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          <span className="font-medium text-foreground">Status note:</span> Argon2id
          authentication, AES-256-GCM file encryption, and encrypted file
          storage are implemented. The RSA and Diffie-Hellman sections on this
          page are educational demonstrations only. RSA-OAEP, RSA-PSS, SHA3-256,
          and Diffie-Hellman vault key management are not implemented yet.
        </p>
      </div>
    </div>
  );
}

function KeyOwnershipRow({ text, safe }: { text: string; safe?: boolean }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {safe ? (
        <CheckCircle2 className="size-4 shrink-0 text-success" />
      ) : (
        <Lock className="size-4 shrink-0 text-muted-foreground/60" />
      )}
      <span className="text-muted-foreground">{text}</span>
      <span className="ml-auto text-[11px] text-muted-foreground">
        {safe ? "Current" : "Not implemented"}
      </span>
    </div>
  );
}
