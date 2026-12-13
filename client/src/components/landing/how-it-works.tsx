import {
  CloudUpload,
  KeyRound,
  Lock,
  UserPlus,
} from "lucide-react";
import { SectionHeading } from "./section-heading";

const steps = [
  {
    title: "Create your account",
    description:
      "Your password is hashed with Argon2id on the server. The plain password is never stored.",
    icon: UserPlus,
  },
  {
    title: "Generate keys locally",
    description:
      "Your browser creates an RSA-OAEP key pair for encryption and an RSA-PSS pair for signing.",
    icon: KeyRound,
  },
  {
    title: "Encrypt and sign",
    description:
      "AES-256-GCM protects the file, RSA-OAEP wraps its key, and RSA-PSS signs the digest.",
    icon: Lock,
  },
  {
    title: "Store only ciphertext",
    description:
      "The server saves encrypted bytes and metadata. Ownership checks protect every operation.",
    icon: CloudUpload,
  },
];

/** Four-step explanation of how the vault works. */
export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-y bg-muted/30"
    >
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="From your file to an encrypted vault in four steps."
          description="Each step has one job. No plaintext file, private key, or unwrapped AES key is ever sent to the backend."
        />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="relative rounded-xl border bg-background p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <step.icon className="size-5" />
                </span>
                <span className="font-heading text-2xl font-semibold text-muted-foreground/30">
                  0{index + 1}
                </span>
              </div>
              <h3 className="font-medium">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
