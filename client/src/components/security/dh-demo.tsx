"use client";

import { useState } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FlaskConical,
  KeyRound,
  RefreshCw,
  ShieldAlert,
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
import {
  DH_INSTRUCTOR_EXAMPLES,
  RFC3526_GROUP14,
  bitLength,
  buildExchange,
  createExchange,
  type DhExchange,
} from "@/lib/crypto-algo/dh";
import { cn } from "@/lib/utils";

type DemoMode = { kind: "live" } | { kind: "example"; index: number };

// Long numbers are shortened for display; the real value is always used in
// the calculations. The full values are available in Advanced Details.
function formatValue(value: bigint, maxDigits = 44): string {
  const text = value.toString();
  if (text.length <= maxDigits) {
    return text;
  }
  return `${text.slice(0, 28)}…${text.slice(-10)} (${text.length} digits)`;
}

function ValueBox({
  label,
  value,
  kind,
  hidden,
  onToggleHidden,
}: {
  label: string;
  value: bigint;
  kind: "public" | "private" | "secret";
  hidden?: boolean;
  onToggleHidden?: () => void;
}) {
  const isHidden = hidden === true;

  return (
    <div
      className={cn(
        "rounded-lg border p-3",
        kind === "private" && "border-amber-500/30 bg-amber-500/5",
        kind === "secret" && "border-primary/30 bg-primary/5",
        kind === "public" && "bg-muted/10"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">{label}</p>
        {onToggleHidden && (
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={onToggleHidden}
            aria-label={isHidden ? `Reveal ${label}` : `Hide ${label}`}
          >
            {isHidden ? <Eye /> : <EyeOff />}
          </Button>
        )}
      </div>
      <p className="mt-1 font-mono text-sm break-all">
        {isHidden ? "•".repeat(16) : formatValue(value, kind === "private" ? 80 : 44)}
      </p>
    </div>
  );
}

export function DhDemo() {
  const [exchange, setExchange] = useState<DhExchange | null>(null);
  const [mode, setMode] = useState<DemoMode>({ kind: "live" });
  const [error, setError] = useState<string | null>(null);
  const [showAlicePrivate, setShowAlicePrivate] = useState(false);
  const [showBobPrivate, setShowBobPrivate] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  function resetView(nextMode: DemoMode) {
    setMode(nextMode);
    setShowAlicePrivate(false);
    setShowBobPrivate(false);
    setShowAdvanced(false);
    setError(null);
  }

  function runLiveExchange() {
    try {
      // Fresh random private values every time, using the 2048-bit group.
      const result = createExchange(RFC3526_GROUP14);
      setExchange(result);
      resetView({ kind: "live" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Exchange failed.");
    }
  }

  function runInstructorExample(index: number) {
    try {
      const example = DH_INSTRUCTOR_EXAMPLES[index];
      const result = buildExchange(
        { p: example.p, g: example.g },
        example.alicePrivate,
        example.bobPrivate
      );
      setExchange(result);
      resetView({ kind: "example", index });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Example failed.");
    }
  }

  const isExample = mode.kind === "example";
  const modeLabel =
    mode.kind === "live"
      ? "Live exchange · RFC 3526 Group 14 · 2048-bit prime"
      : `${DH_INSTRUCTOR_EXAMPLES[mode.index].label} · educational test vector`;

  return (
    <Card className="border-amber-500/30">
      <CardHeader className="border-b">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-amber-500/40 text-amber-700 dark:text-amber-300"
            >
              Educational demo
            </Badge>
            <Badge variant="secondary">Finite-field Diffie-Hellman</Badge>
            <Badge variant="outline">Client-side only</Badge>
          </div>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="size-5 text-primary" />
            Diffie-Hellman key exchange demonstration
          </CardTitle>
          <CardDescription className="max-w-3xl">
            Alice and Bob agree on the same shared secret without ever sending
            it to each other. Every number below is calculated from the actual
            inputs, not predefined.
          </CardDescription>
        </div>

        <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-muted-foreground">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-300" />
          <p>
            <span className="font-medium text-foreground">Not a secure protocol.</span>{" "}
            Classic DH without authentication is vulnerable to man-in-the-middle
            attacks. The BigInt arithmetic here is also not constant-time. The
            shared secret is <span className="font-medium text-foreground">not</span>{" "}
            used as an AES key - a key derivation step (HKDF) is not part of
            this project yet.
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-wrap gap-2">
          <Button onClick={runLiveExchange}>
            <RefreshCw />
            Generate New Exchange
          </Button>
          {DH_INSTRUCTOR_EXAMPLES.map((example, index) => (
            <Button
              key={example.label}
              variant="outline"
              onClick={() => runInstructorExample(index)}
            >
              <FlaskConical />
              {example.label}
            </Button>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        {!exchange ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 px-6 py-14 text-center">
            <ArrowLeftRight className="mb-3 size-6 text-muted-foreground" />
            <p className="font-medium">No exchange yet</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Generate a fresh exchange, or load one of the instructor examples
              from the course PDF.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant={isExample ? "outline" : "secondary"}>
                {modeLabel}
              </Badge>
              {!isExample && (
                <span>
                  p has {bitLength(exchange.p)} bits · g = {exchange.g.toString()}
                </span>
              )}
            </div>

            {/* Public parameters */}
            <section className="space-y-2 rounded-xl border p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Public parameters (shared)
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <ValueBox label="p (prime modulus)" value={exchange.p} kind="public" />
                <ValueBox label="g (generator / base)" value={exchange.g} kind="public" />
              </div>
            </section>

            {/* Alice and Bob */}
            <div className="grid gap-4 lg:grid-cols-2">
              <section className="space-y-3 rounded-xl border p-4">
                <p className="text-sm font-semibold">Alice</p>
                <ValueBox
                  label="a (private)"
                  value={exchange.alicePrivate}
                  kind="private"
                  hidden={!showAlicePrivate}
                  onToggleHidden={() => setShowAlicePrivate((current) => !current)}
                />
                <ValueBox label="A = g^a mod p (public)" value={exchange.alicePublic} kind="public" />
              </section>

              <section className="space-y-3 rounded-xl border p-4">
                <p className="text-sm font-semibold">Bob</p>
                <ValueBox
                  label="b (private)"
                  value={exchange.bobPrivate}
                  kind="private"
                  hidden={!showBobPrivate}
                  onToggleHidden={() => setShowBobPrivate((current) => !current)}
                />
                <ValueBox label="B = g^b mod p (public)" value={exchange.bobPublic} kind="public" />
              </section>
            </div>

            {/* Exchange of public values */}
            <section className="rounded-xl border bg-muted/10 p-4">
              <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Public key exchange
              </p>
              <div className="flex flex-col items-center gap-2 text-sm sm:flex-row sm:justify-center">
                <span className="rounded-md bg-background px-2 py-1 font-mono text-xs">
                  Alice sends A = {formatValue(exchange.alicePublic)}
                </span>
                <ArrowLeftRight className="size-4 shrink-0 text-primary" />
                <span className="rounded-md bg-background px-2 py-1 font-mono text-xs">
                  Bob sends B = {formatValue(exchange.bobPublic)}
                </span>
              </div>
              <p className="mt-3 text-center text-[11px] text-muted-foreground">
                Only A and B travel over the network. a and b never leave the
                owner&apos;s browser.
              </p>
            </section>

            {/* Shared secret */}
            <section className="space-y-3 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">Shared secret</p>
                {exchange.secretsMatch ? (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-success">
                    <CheckCircle2 className="size-4" />
                    Both sides match
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-destructive">
                    <XCircle className="size-4" />
                    Secrets differ
                  </span>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <ValueBox
                  label="Alice: s = B^a mod p"
                  value={exchange.aliceSharedSecret}
                  kind="secret"
                />
                <ValueBox
                  label="Bob: s = A^b mod p"
                  value={exchange.bobSharedSecret}
                  kind="secret"
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                Both parties computed the same value from different inputs. An
                eavesdropper sees p, g, A and B but would have to solve the
                discrete logarithm problem to find s.
              </p>
            </section>
          </div>
        )}

        {/* Advanced details */}
        {exchange && (
          <section className="rounded-xl border">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-3 p-4 text-left"
              onClick={() => setShowAdvanced((current) => !current)}
              aria-expanded={showAdvanced}
            >
              <div>
                <h3 className="text-sm font-semibold">Advanced Details (optional)</h3>
                <p className="text-xs text-muted-foreground">
                  The formulas with their actual numbers, and the full values.
                </p>
              </div>
              {showAdvanced ? (
                <ChevronUp className="size-4" />
              ) : (
                <ChevronDown className="size-4" />
              )}
            </button>

            {showAdvanced && (
              <div className="space-y-3 border-t p-4 font-mono text-xs">
                <p>
                  A = g^a mod p = {exchange.g.toString()}^{exchange.alicePrivate.toString()} mod{" "}
                  {exchange.p.toString()} = {exchange.alicePublic.toString()}
                </p>
                <p>
                  B = g^b mod p = {exchange.g.toString()}^{exchange.bobPrivate.toString()} mod{" "}
                  {exchange.p.toString()} = {exchange.bobPublic.toString()}
                </p>
                <p className="text-primary">
                  s = B^a mod p = {exchange.aliceSharedSecret.toString()}
                </p>
                <p className="text-primary">
                  s = A^b mod p = {exchange.bobSharedSecret.toString()}
                </p>
                <p className="font-sans text-[11px] text-muted-foreground">
                  The private values a and b are only shown here because this is
                  a classroom demonstration. Real implementations never display
                  them.
                </p>
              </div>
            )}
          </section>
        )}
      </CardContent>
    </Card>
  );
}
