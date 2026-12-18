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
  Loader2,
  RefreshCw,
  Server,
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
import { apiRequest } from "@/lib/api";
import { cn } from "@/lib/utils";

// ===========================================================================
// Part 1 - The Diffie-Hellman math
//
//   Public: p (prime), g (base)
//   Private: a (Alice), b (Bob)
//   A = g^a mod p        B = g^b mod p
//   s = B^a mod p    =   A^b mod p     (the shared secret)
// ===========================================================================

// RFC 3526 Group 14: the standardized 2048-bit MODP prime, with g = 2.
const GROUP_14_PRIME_HEX = [
  "FFFFFFFFFFFFFFFFC90FDAA22168C234C4C6628B80DC1CD1",
  "29024E088A67CC74020BBEA63B139B22514A08798E3404DD",
  "EF9519B3CD3A431B302B0A6DF25F14374FE1356D6D51C245",
  "E485B576625E7EC6F44C42E9A637ED6B0BFF5CB6F406B7ED",
  "EE386BFB5A899FA5AE9F24117C4B1FE649286651ECE45B3D",
  "C2007CB8A163BF0598DA48361C55D39A69163FA8FD24CF5F",
  "83655D23DCA3AD961C62F356208552BB9ED529077096966D",
  "670C354E4ABC9804F1746C08CA18217C32905E462E36CE3B",
  "E39E772C180E86039B2783A2EC07A28FB5C55DF06F4C52C9",
  "DE2BCBF6955817183995497CEA956AE515D2261898FA0510",
  "15728E5A8AACAA68FFFFFFFFFFFFFFFF",
].join("");

export const GROUP_14 = {
  p: BigInt(`0x${GROUP_14_PRIME_HEX}`),
  g: BigInt(2),
};

// Test vectors from the course PDF. Educational only - these primes are tiny.
export const INSTRUCTOR_EXAMPLES = [
  {
    label: "Instructor Example 1",
    p: BigInt(17),
    g: BigInt(4),
    a: BigInt(3),
    b: BigInt(6),
  },
  {
    label: "Instructor Example 2",
    p: BigInt(23),
    g: BigInt(5),
    a: BigInt(4),
    b: BigInt(3),
  },
];

/** base^exponent mod modulus (square-and-multiply). */
function modPow(base, exponent, modulus) {
  let result = BigInt(1);
  let b = base % modulus;
  let e = exponent;

  while (e > BigInt(0)) {
    if (e % BigInt(2) === BigInt(1)) result = (result * b) % modulus;
    b = (b * b) % modulus;
    e = e / BigInt(2);
  }

  return result;
}

/** Number of bits needed to write the value in binary. */
function bitLength(value) {
  return value <= BigInt(0) ? 0 : value.toString(2).length;
}

/** Trial-division prime check - only usable for small numbers. */
function isPrime(value) {
  if (value < BigInt(2)) return false;
  if (value === BigInt(2)) return true;
  if (value % BigInt(2) === BigInt(0)) return false;
  for (let i = BigInt(3); i * i <= value; i += BigInt(2)) {
    if (value % i === BigInt(0)) return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

/** p must be an odd prime (checked by trial division only when small) and g in range. */
export function checkGroup({ p, g }) {
  if (typeof p !== "bigint" || typeof g !== "bigint") {
    throw new Error("p and g must be BigInt values.");
  }
  if (p <= BigInt(2) || p % BigInt(2) === BigInt(0)) {
    throw new Error("p must be an odd prime greater than 2.");
  }
  // The 2048-bit group prime is a known constant - never trial-divide it.
  if (p <= BigInt(10_000_000) && !isPrime(p)) {
    throw new Error(`p (${p}) is not prime.`);
  }
  if (g < BigInt(2) || g > p - BigInt(2)) {
    throw new Error("g must satisfy 2 <= g <= p - 2.");
  }
}

/** Private values must be 2..p-2 so the result cannot collapse to 0 or 1. */
export function checkPrivate(value, p) {
  if (typeof value !== "bigint") {
    throw new Error("Private value must be a BigInt.");
  }
  if (value < BigInt(2) || value > p - BigInt(2)) {
    throw new Error("Private value must satisfy 2 <= value <= p - 2.");
  }
}

/**
 * Public values must be real group elements (2..p-1; p-1 is allowed because the
 * course example produces 16 with p = 17).
 * With `strict` (used for the standardized group) it also enforces the
 * subgroup check value^((p-1)/2) mod p = 1.
 */
export function checkPublic(value, p, strict = false) {
  if (typeof value !== "bigint") {
    throw new Error("Public value must be a BigInt.");
  }
  if (value < BigInt(2) || value > p - BigInt(1)) {
    throw new Error("Public value must satisfy 2 <= value <= p - 1.");
  }
  if (!strict) return;

  if (value > p - BigInt(2)) {
    throw new Error("Public value must satisfy 2 <= value <= p - 2.");
  }
  if (modPow(value, (p - BigInt(1)) / BigInt(2), p) !== BigInt(1)) {
    throw new Error("Public value failed the subgroup check.");
  }
}

// ---------------------------------------------------------------------------
// Random values and the exchange
// ---------------------------------------------------------------------------

/** Random private value in 2..p-2 from the secure generator (never Math.random). */
export function randomPrivateValue(p) {
  const byteLength = Math.ceil(bitLength(p) / 8);
  const bytes = new Uint8Array(byteLength);

  for (;;) {
    crypto.getRandomValues(bytes);
    let value = BigInt(0);
    for (const byte of bytes) value = (value << BigInt(8)) | BigInt(byte);
    if (value >= BigInt(2) && value <= p - BigInt(2)) return value;
  }
}

/** A = g^a mod p (or B = g^b mod p). */
export function publicValue(privateValue, group) {
  checkGroup(group);
  checkPrivate(privateValue, group.p);
  return modPow(group.g, privateValue, group.p);
}

/** s = theirPublic^myPrivate mod p. */
export function sharedSecret(theirPublic, myPrivate, p) {
  checkPublic(theirPublic, p);
  checkPrivate(myPrivate, p);
  return modPow(theirPublic, myPrivate, p);
}

/**
 * Runs one exchange. Private values are generated when not provided
 * (the instructor examples pass their fixed values).
 */
export function createExchange(group = GROUP_14, alicePrivate, bobPrivate) {
  checkGroup(group);
  const a = alicePrivate ?? randomPrivateValue(group.p);
  const b = bobPrivate ?? randomPrivateValue(group.p);

  const alicePublic = publicValue(a, group);
  const bobPublic = publicValue(b, group);
  const aliceSecret = sharedSecret(bobPublic, a, group.p);
  const bobSecret = sharedSecret(alicePublic, b, group.p);

  return {
    p: group.p,
    g: group.g,
    a,
    b,
    alicePublic,
    bobPublic,
    aliceSecret,
    bobSecret,
    match: aliceSecret === bobSecret,
  };
}

// ---------------------------------------------------------------------------
// Canonical encoding and SHA-256 fingerprint
// ---------------------------------------------------------------------------

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

/**
 * Canonical encoding used by the browser AND the server before hashing:
 * big-endian hex, zero-padded to the modulus length (256 bytes for Group 14).
 * Fixed width matters: an unpadded secret starting with a zero byte would
 * otherwise hash differently on each side.
 */
function canonicalSecretHex(secret, p) {
  const modulusBytes = Math.ceil(bitLength(p) / 8);
  const hex = secret.toString(16);
  if (hex.length > modulusBytes * 2) throw new Error("Secret is larger than p.");
  return hex.padStart(modulusBytes * 2, "0");
}

/**
 * SHA-256 fingerprint of the shared secret. This is an integrity check that
 * both sides computed the same secret - it is NOT key derivation and the
 * result is never used as a key.
 */
async function fingerprint(secret, p) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    hexToBytes(canonicalSecretHex(secret, p))
  );
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

// ===========================================================================
// Part 2 - The React UI
// ===========================================================================

function formatValue(value, maxDigits = 44) {
  const text = value.toString();
  return text.length <= maxDigits
    ? text
    : `${text.slice(0, 28)}…${text.slice(-10)} (${text.length} digits)`;
}

function ValueBox({ label, value, kind, hidden, onToggle }) {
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
        {onToggle && (
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={onToggle}
            aria-label={hidden ? "Reveal private values" : "Hide private values"}
          >
            {hidden ? <Eye /> : <EyeOff />}
          </Button>
        )}
      </div>
      <p className="mt-1 font-mono text-sm break-all">
        {hidden ? "•".repeat(16) : formatValue(value, kind === "private" ? 80 : 44)}
      </p>
    </div>
  );
}

export function DhDemo() {
  const [exchange, setExchange] = useState(null);
  const [exampleIndex, setExampleIndex] = useState(null); // null = live group
  const [showPrivate, setShowPrivate] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [error, setError] = useState(null);

  function runLive() {
    try {
      setExchange(createExchange(GROUP_14));
      setExampleIndex(null);
      setShowPrivate(false);
      setError(null);
    } catch (caught) {
      setError(caught.message);
    }
  }

  function runExample(index) {
    try {
      const example = INSTRUCTOR_EXAMPLES[index];
      setExchange(
        createExchange({ p: example.p, g: example.g }, example.a, example.b)
      );
      setExampleIndex(index);
      setShowPrivate(false);
      setError(null);
    } catch (caught) {
      setError(caught.message);
    }
  }

  const label =
    exampleIndex === null
      ? "Live exchange · RFC 3526 Group 14 · 2048-bit prime"
      : `${INSTRUCTOR_EXAMPLES[exampleIndex].label} · educational test vector`;

  return (
    <Card className="border-amber-500/30">
      <CardHeader className="border-b">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-amber-500/40 text-amber-700 dark:text-amber-300">
              Educational demo
            </Badge>
            <Badge variant="secondary">Finite-field Diffie-Hellman</Badge>
            <Badge variant="outline">Browser + server exchange</Badge>
          </div>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="size-5 text-primary" />
            Diffie-Hellman key exchange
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
            Unauthenticated DH is vulnerable to man-in-the-middle attacks, and
            JavaScript BigInt arithmetic is not guaranteed to be constant-time.
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {error && (
          <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button onClick={runLive}>
            <RefreshCw />
            Generate New Exchange
          </Button>
          {INSTRUCTOR_EXAMPLES.map((example, index) => (
            <Button key={example.label} variant="outline" onClick={() => runExample(index)}>
              <FlaskConical />
              {example.label}
            </Button>
          ))}
        </div>

        {!exchange ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 px-6 py-14 text-center">
            <ArrowLeftRight className="mb-3 size-6 text-muted-foreground" />
            <p className="font-medium">No exchange yet</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Generate a fresh exchange, or load one of the instructor examples.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <Badge variant={exampleIndex === null ? "secondary" : "outline"}>{label}</Badge>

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

            {/* Private values + public values */}
            <div className="grid gap-4 lg:grid-cols-2">
              <section className="space-y-3 rounded-xl border p-4">
                <p className="text-sm font-semibold">Alice</p>
                <ValueBox
                  label="a (private)"
                  value={exchange.a}
                  kind="private"
                  hidden={!showPrivate}
                  onToggle={() => setShowPrivate((current) => !current)}
                />
                <ValueBox label="A = g^a mod p (public)" value={exchange.alicePublic} kind="public" />
              </section>

              <section className="space-y-3 rounded-xl border p-4">
                <p className="text-sm font-semibold">Bob</p>
                <ValueBox
                  label="b (private)"
                  value={exchange.b}
                  kind="private"
                  hidden={!showPrivate}
                  onToggle={() => setShowPrivate((current) => !current)}
                />
                <ValueBox label="B = g^b mod p (public)" value={exchange.bobPublic} kind="public" />
              </section>
            </div>

            {/* Public exchange */}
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
                Only A and B would be sent. The private values a and b stay with
                their owners.
              </p>
            </section>

            {/* Shared secret */}
            <section className="space-y-3 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">Shared secret</p>
                {exchange.match ? (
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
                <ValueBox label="Alice: s = B^a mod p" value={exchange.aliceSecret} kind="secret" />
                <ValueBox label="Bob: s = A^b mod p" value={exchange.bobSecret} kind="secret" />
              </div>
              <p className="text-[11px] text-muted-foreground">
                Both parties computed the same value from different inputs. An
                eavesdropper sees p, g, A and B but would have to solve the
                discrete logarithm problem to find s.
              </p>
            </section>

            {/* Advanced details */}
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
                {showAdvanced ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
              </button>

              {showAdvanced && (
                <div className="space-y-3 border-t p-4 font-mono text-xs">
                  <p>
                    A = g^a mod p = {exchange.g.toString()}^{exchange.a.toString()} mod{" "}
                    {exchange.p.toString()} = {exchange.alicePublic.toString()}
                  </p>
                  <p>
                    B = g^b mod p = {exchange.g.toString()}^{exchange.b.toString()} mod{" "}
                    {exchange.p.toString()} = {exchange.bobPublic.toString()}
                  </p>
                  <p className="text-primary">s = B^a mod p = {exchange.aliceSecret.toString()}</p>
                  <p className="text-primary">s = A^b mod p = {exchange.bobSecret.toString()}</p>
                  <p className="font-sans text-[11px] text-muted-foreground">
                    Private values are shown only for classroom inspection. Real
                    implementations never display them.
                  </p>
                </div>
              )}
            </section>
          </div>
        )}

        <ServerExchange />
      </CardContent>
    </Card>
  );
}

// The real exchange: browser <-> Express server (OpenSSL modp14).
function ServerExchange() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  async function run() {
    if (isRunning) return;
    setIsRunning(true);
    setError(null);

    try {
      // 1) Browser: fresh private value and public value A.
      const clientPrivate = randomPrivateValue(GROUP_14.p);
      const clientPublic = publicValue(clientPrivate, GROUP_14);

      // 2) Send only A to the server.
      const response = await apiRequest("/api/dh/exchange", {
        method: "POST",
        body: JSON.stringify({ clientPublic: clientPublic.toString(16) }),
      });

      // 3) Validate everything the server sent back.
      if (
        typeof response?.primeHex !== "string" ||
        typeof response?.generatorHex !== "string" ||
        typeof response?.serverPublicHex !== "string" ||
        typeof response?.serverSecretFingerprint !== "string"
      ) {
        throw new Error("The server response is incomplete.");
      }
      const serverPrime = BigInt(`0x${response.primeHex}`);
      const serverGenerator = BigInt(`0x${response.generatorHex}`);
      if (serverPrime !== GROUP_14.p || serverGenerator !== GROUP_14.g) {
        throw new Error("The server used a different Diffie-Hellman group.");
      }
      const serverPublic = BigInt(`0x${response.serverPublicHex}`);
      checkPublic(serverPublic, serverPrime, true);
      if (!/^[0-9a-f]{64}$/.test(response.serverSecretFingerprint)) {
        throw new Error("The server fingerprint is not a SHA-256 hex digest.");
      }

      // 4) Browser computes the shared secret independently.
      const clientSecret = sharedSecret(serverPublic, clientPrivate, serverPrime);
      if (clientSecret <= BigInt(1) || clientSecret >= serverPrime) {
        throw new Error("The computed shared secret is out of range.");
      }

      // 5) Compare fingerprints - the secret itself is never sent.
      const clientFingerprint = await fingerprint(clientSecret, serverPrime);
      setResult({
        group: response.group,
        clientPublic,
        serverPublic,
        clientFingerprint,
        serverFingerprint: response.serverSecretFingerprint,
        match: clientFingerprint === response.serverSecretFingerprint,
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Exchange failed.");
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <section className="space-y-3 rounded-xl border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Server className="size-4 text-primary" />
            Real exchange with the server
          </p>
          <p className="text-xs text-muted-foreground">
            The Express server runs the other side with Node&apos;s native
            OpenSSL Diffie-Hellman (modp14). Your browser computes its own side.
          </p>
        </div>
        <Button onClick={() => void run()} disabled={isRunning}>
          {isRunning ? <Loader2 className="animate-spin" /> : <RefreshCw />}
          Run server exchange
        </Button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="outline">{result.group}</Badge>
            {result.match ? (
              <span className="flex items-center gap-1.5 text-xs font-medium text-success">
                <CheckCircle2 className="size-4" />
                Both sides computed the same shared secret
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs font-medium text-destructive">
                <XCircle className="size-4" />
                Shared secrets differ
              </span>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <ValueBox label="Browser public value A" value={result.clientPublic} kind="public" />
            <ValueBox label="Server public value B (OpenSSL)" value={result.serverPublic} kind="public" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border bg-muted/10 p-3">
              <p className="text-xs text-muted-foreground">Browser SHA-256 of s</p>
              <p className="mt-1 font-mono text-xs break-all">{result.clientFingerprint}</p>
            </div>
            <div className="rounded-lg border bg-muted/10 p-3">
              <p className="text-xs text-muted-foreground">Server SHA-256 of s</p>
              <p className="mt-1 font-mono text-xs break-all">{result.serverFingerprint}</p>
            </div>
          </div>

          <p className="text-[11px] text-muted-foreground">
            The shared secret is never sent. Each side hashes it with SHA-256
            (big-endian, zero-padded to 256 bytes) and the fingerprints are
            compared - an integrity check, not key derivation. The
            server&apos;s private value exists only for this request and is
            never stored.
          </p>
        </div>
      )}
    </section>
  );
}
