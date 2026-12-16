"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  KeyRound,
  LockKeyhole,
  RefreshCw,
  ShieldAlert,
  UnlockKeyhole,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  RSA_INSTRUCTOR_EXAMPLE,
  SUPPORTED_CHARACTERS_DESCRIPTION,
  decodeMessage,
  decryptBlocks,
  encryptBlocks,
  generateDemoKeys,
  validateMessageForKey,
  type RsaKeyPair,
} from "@/lib/crypto-algo/rsa";

type DemoState = {
  keys: RsaKeyPair | null;
  message: string;
  encodedBlocks: bigint[] | null;
  ciphertextBlocks: bigint[] | null;
  decryptedBlocks: bigint[] | null;
  recoveredMessage: string;
  error: string | null;
  showAdvanced: boolean;
  statusNote: string | null;
};

const INITIAL_STATE: DemoState = {
  keys: null,
  message: "",
  encodedBlocks: null,
  ciphertextBlocks: null,
  decryptedBlocks: null,
  recoveredMessage: "",
  error: null,
  showAdvanced: false,
  statusNote: null,
};

function formatBlocks(blocks: bigint[] | null): string {
  if (!blocks) return "—";
  return blocks.map((b) => b.toString()).join(", ");
}

export function RsaDemo() {
  const [state, setState] = useState<DemoState>(INITIAL_STATE);

  function resetOutputs(partial?: Partial<DemoState>) {
    setState((current) => ({
      ...current,
      encodedBlocks: null,
      ciphertextBlocks: null,
      decryptedBlocks: null,
      recoveredMessage: "",
      error: null,
      statusNote: null,
      ...partial,
    }));
  }

  function handleGenerateKeys() {
    try {
      const keys = generateDemoKeys();
      setState((current) => ({
        ...current,
        keys,
        encodedBlocks: null,
        ciphertextBlocks: null,
        decryptedBlocks: null,
        recoveredMessage: "",
        error: null,
        statusNote: "Demo RSA keys generated. You can now enter a message and encrypt it.",
      }));
    } catch (error) {
      setState((current) => ({
        ...current,
        error: error instanceof Error ? error.message : "Failed to generate keys.",
        statusNote: null,
      }));
    }
  }

  function handleLoadInstructorExample() {
    try {
      const { keys, message, ciphertextBlocks } = RSA_INSTRUCTOR_EXAMPLE;
      const encodedBlocks = validateMessageForKey(message, keys.n);
      const decryptedBlocks = decryptBlocks(ciphertextBlocks, keys.d, keys.n);
      const recoveredMessage = decodeMessage(decryptedBlocks);
      setState({
        keys,
        message,
        encodedBlocks,
        ciphertextBlocks,
        decryptedBlocks,
        recoveredMessage,
        error: null,
        showAdvanced: true,
        statusNote: "Instructor example loaded (SUZANNE). The full encryption/decryption result is shown.",
      });
    } catch (error) {
      setState((current) => ({
        ...current,
        error: error instanceof Error ? error.message : "Failed to load instructor example.",
      }));
    }
  }

  function handleEncrypt() {
    try {
      if (!state.keys) {
        throw new Error("Generate demo keys first (or load the instructor example).");
      }
      const encodedBlocks = validateMessageForKey(state.message, state.keys.n);
      const ciphertextBlocks = encryptBlocks(encodedBlocks, state.keys.e, state.keys.n);
      setState((current) => ({
        ...current,
        encodedBlocks,
        ciphertextBlocks,
        decryptedBlocks: null,
        recoveredMessage: "",
        error: null,
        statusNote: "Message encoded and encrypted with the public key.",
      }));
    } catch (error) {
      setState((current) => ({
        ...current,
        encodedBlocks: null,
        ciphertextBlocks: null,
        decryptedBlocks: null,
        recoveredMessage: "",
        error: error instanceof Error ? error.message : "Encryption failed.",
        statusNote: null,
      }));
    }
  }

  function handleDecrypt() {
    try {
      if (!state.keys) {
        throw new Error("No RSA keys available. Generate keys or load the instructor example first.");
      }
      if (!state.ciphertextBlocks) {
        throw new Error("No ciphertext to decrypt. Encrypt a message first.");
      }
      const decryptedBlocks = decryptBlocks(state.ciphertextBlocks, state.keys.d, state.keys.n);
      const recoveredMessage = decodeMessage(decryptedBlocks);
      setState((current) => ({
        ...current,
        decryptedBlocks,
        recoveredMessage,
        error: null,
        statusNote: "Ciphertext decrypted with the private key and decoded back to text.",
      }));
    } catch (error) {
      setState((current) => ({
        ...current,
        decryptedBlocks: null,
        recoveredMessage: "",
        error: error instanceof Error ? error.message : "Decryption failed.",
        statusNote: null,
      }));
    }
  }

  function handleReset() {
    setState(INITIAL_STATE);
  }

  const keys = state.keys;
  const hasDecryption = state.recoveredMessage !== "" || state.decryptedBlocks !== null;
  const messagesMatch = hasDecryption && state.message !== "" && state.recoveredMessage === state.message;

  return (
    <Card className="border-amber-500/30">
      <CardHeader className="border-b">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-amber-500/40 text-amber-700 dark:text-amber-300">
              Educational demo
            </Badge>
            <Badge variant="secondary">Textbook RSA</Badge>
            <Badge variant="outline">Client-side only</Badge>
          </div>
          <CardTitle className="flex items-center gap-2">
            <LockKeyhole className="size-5 text-primary" />
            RSA encryption/decryption demonstration
          </CardTitle>
          <CardDescription className="max-w-3xl">
            This follows the classroom RSA workflow: key generation, message
            encoding, encryption, decryption, message decoding, and
            verification. It uses a text message (not manual math inputs).
          </CardDescription>
        </div>

        <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-muted-foreground">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-300" />
          <p>
            <span className="font-medium text-foreground">Not for real encryption.</span>{" "}
            This is textbook RSA with small numbers and no secure padding (no
            OAEP). Do not use it for uploaded files, passwords, session tokens,
            or AES keys. Real file encryption in this project is handled by
            AES-256-GCM (planned/implemented separately).
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleLoadInstructorExample}>
            <FlaskConical />
            Load Instructor Example
          </Button>
          <Button variant="ghost" onClick={handleReset}>
            <RefreshCw />
            Reset
          </Button>
        </div>

        {state.error && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p>{state.error}</p>
          </div>
        )}
        {state.statusNote && !state.error && (
          <div className="rounded-lg border bg-muted/20 p-3 text-sm text-muted-foreground">
            {state.statusNote}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-2">
          {/* 1. Key Generation */}
          <section className="space-y-4 rounded-xl border p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Step 1</p>
                <h3 className="text-sm font-semibold">RSA Key Generation</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Generates small demo keys internally (PDF workflow: choose d, compute e).
                </p>
              </div>
              <Button size="sm" onClick={handleGenerateKeys}>
                <KeyRound />
                Generate Demo Keys
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <KeyBox
                label="Public key (e, n)"
                value={keys ? `(${keys.e.toString()}, ${keys.n.toString()})` : "—"}
                hint="Used for encryption"
              />
              <KeyBox
                label="Private key (d, n)"
                value={keys ? `(${keys.d.toString()}, ${keys.n.toString()})` : "—"}
                hint="Used for decryption (educational demo only)"
                sensitive
              />
            </div>

            <p className="text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">Warning:</span> Private key is shown only for this
              classroom demo. Real private keys must never be shared or stored in plaintext.
            </p>
          </section>

          {/* 2. Message Encryption */}
          <section className="space-y-4 rounded-xl border p-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Step 2</p>
              <h3 className="text-sm font-semibold">Message Encryption</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Enter a text message. It is encoded to numbers, then encrypted block by block using the public key.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rsa-message">Original message</Label>
              <Textarea
                id="rsa-message"
                placeholder="Enter message (e.g. SUZANNE)"
                value={state.message}
                onChange={(e) => {
                  const value = e.target.value;
                  resetOutputs({ message: value });
                }}
                className="min-h-24 font-mono"
              />
              <p className="text-[11px] text-muted-foreground">
                Supported characters: {SUPPORTED_CHARACTERS_DESCRIPTION}.
              </p>
            </div>

            <Button onClick={handleEncrypt}>
              <LockKeyhole />
              Encrypt Message
            </Button>

            <div className="space-y-2">
              <Label>Ciphertext (numeric blocks)</Label>
              <div className="min-h-12 rounded-md border bg-muted/20 p-3 font-mono text-sm break-words">
                {formatBlocks(state.ciphertextBlocks)}
              </div>
            </div>
          </section>

          {/* 3. Message Decryption */}
          <section className="space-y-4 rounded-xl border p-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Step 3</p>
              <h3 className="text-sm font-semibold">Message Decryption</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Decrypt the ciphertext blocks using the private key, then decode numbers back to characters.
              </p>
            </div>

            <Button onClick={handleDecrypt} variant="secondary">
              <UnlockKeyhole />
              Decrypt Message
            </Button>

            <div className="space-y-2">
              <Label>Recovered message</Label>
              <div className="min-h-12 rounded-md border bg-muted/20 p-3 font-mono text-sm break-words">
                {state.recoveredMessage || "—"}
              </div>
            </div>
          </section>

          {/* 4. Verification */}
          <section className="space-y-4 rounded-xl border p-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Step 4</p>
              <h3 className="text-sm font-semibold">Verification</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Compare the original message and recovered message.
              </p>
            </div>

            <div className="space-y-2 text-sm">
              <CompareRow label="Original message" value={state.message || "—"} />
              <CompareRow label="Recovered message" value={state.recoveredMessage || "—"} />
            </div>

            <div className={hasDecryption
              ? (messagesMatch
                ? "rounded-lg border border-success/30 bg-success/5 p-3"
                : "rounded-lg border border-destructive/30 bg-destructive/5 p-3")
              : "rounded-lg border bg-muted/20 p-3"
            }>
              {!hasDecryption ? (
                <p className="text-sm text-muted-foreground">No decryption result yet.</p>
              ) : messagesMatch ? (
                <div className="flex items-center gap-2 text-sm font-medium text-success">
                  <CheckCircle2 className="size-4" />
                  <span>Success: recovered message matches the original message.</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm font-medium text-destructive">
                  <XCircle className="size-4" />
                  <span>Failure: recovered message does not match the original message.</span>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* 5. Advanced Details */}
        <section className="rounded-xl border">
          <button
            type="button"
            className="flex w-full items-center justify-between gap-3 p-4 text-left"
            onClick={() => setState((c) => ({ ...c, showAdvanced: !c.showAdvanced }))}
            aria-expanded={state.showAdvanced}
          >
            <div>
              <h3 className="text-sm font-semibold">Advanced Details (optional)</h3>
              <p className="text-xs text-muted-foreground">
                Mathematical values and block-by-block calculations (for learning).
              </p>
            </div>
            {state.showAdvanced ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>

          {state.showAdvanced && (
            <div className="space-y-4 border-t p-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <DetailItem label="p (prime)" value={keys?.p} />
                <DetailItem label="q (prime)" value={keys?.q} />
                <DetailItem label="n = p × q" value={keys?.n} />
                <DetailItem label="z = φ(n) = (p-1)(q-1)" value={keys?.z} />
                <DetailItem label="d (private exponent, chosen)" value={keys?.d} />
                <DetailItem label="e (public exponent, e = d⁻¹ mod z)" value={keys?.e} />
              </div>

              <div className="grid gap-3 lg:grid-cols-2">
                <div className="rounded-lg border bg-muted/10 p-3">
                  <p className="text-xs font-medium text-foreground">Character-to-number conversion</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{SUPPORTED_CHARACTERS_DESCRIPTION}</p>
                  <div className="mt-2 font-mono text-xs break-words text-muted-foreground">
                    {state.message && state.encodedBlocks
                      ? state.message.split("").map((ch, i) => `${ch}=${state.encodedBlocks?.[i]?.toString() ?? "?"}`).join(", ")
                      : "—"}
                  </div>
                </div>

                <div className="rounded-lg border bg-muted/10 p-3">
                  <p className="text-xs font-medium text-foreground">Encryption / decryption blocks</p>
                  <div className="mt-2 space-y-1 font-mono text-xs text-muted-foreground break-words">
                    <p><span className="text-foreground">Plaintext blocks (M):</span> {formatBlocks(state.encodedBlocks)}</p>
                    <p><span className="text-foreground">Ciphertext blocks (C = M^e mod n):</span> {formatBlocks(state.ciphertextBlocks)}</p>
                    <p><span className="text-foreground">Decrypted blocks (M = C^d mod n):</span> {formatBlocks(state.decryptedBlocks)}</p>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-muted-foreground">
                All RSA calculations use JavaScript <span className="font-medium text-foreground">BigInt</span>. No
                values are sent to the server and no keys are stored.
              </p>
            </div>
          )}
        </section>
      </CardContent>
    </Card>
  );
}

function KeyBox({
  label,
  value,
  hint,
  sensitive,
}: {
  label: string;
  value: string;
  hint: string;
  sensitive?: boolean;
}) {
  return (
    <div className={sensitive ? "rounded-lg border border-amber-500/30 bg-amber-500/5 p-3" : "rounded-lg border bg-muted/10 p-3"}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-sm font-semibold break-all">{value}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
    </div>
  );
}

function CompareRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border bg-muted/10 p-2 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-mono text-sm break-all">{value}</span>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: bigint | undefined }) {
  return (
    <div className="rounded-lg border bg-muted/10 p-3">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-sm font-semibold break-all">{value === undefined ? "—" : value.toString()}</p>
    </div>
  );
}
