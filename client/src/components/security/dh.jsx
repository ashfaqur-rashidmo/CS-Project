"use client";

import { useState } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  RefreshCw,
  Server,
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

const GROUP_14 = {
  p: BigInt(`0x${GROUP_14_PRIME_HEX}`),
  g: BigInt(2),
};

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

function checkGroup({ p, g }) {
  if (typeof p !== "bigint" || typeof g !== "bigint") {
    throw new Error("p and g must be BigInt values.");
  }
  if (p <= BigInt(2) || p % BigInt(2) === BigInt(0)) {
    throw new Error("p must be an odd prime greater than 2.");
  }
  if (p <= BigInt(10_000_000) && !isPrime(p)) {
    throw new Error(`p (${p}) is not prime.`);
  }
  if (g < BigInt(2) || g > p - BigInt(2)) {
    throw new Error("g must satisfy 2 <= g <= p - 2.");
  }
}

function checkPrivate(value, p) {
  if (typeof value !== "bigint") {
    throw new Error("Private value must be a BigInt.");
  }
  if (value < BigInt(2) || value > p - BigInt(2)) {
    throw new Error("Private value must satisfy 2 <= value <= p - 2.");
  }
}

function checkPublic(value, p, strict = false) {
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

/** Random private value in 2..p-2 from the secure generator. */
function randomPrivateValue(p) {
  const byteLength = Math.ceil(bitLength(p) / 8);
  const bytes = new Uint8Array(byteLength);

  for (;;) {
    crypto.getRandomValues(bytes);
    let value = BigInt(0);
    for (const byte of bytes) value = (value << BigInt(8)) | BigInt(byte);
    if (value >= BigInt(2) && value <= p - BigInt(2)) return value;
  }
}

function publicValue(privateValue, group) {
  checkGroup(group);
  checkPrivate(privateValue, group.p);
  return modPow(group.g, privateValue, group.p);
}

function sharedSecret(theirPublic, myPrivate, p) {
  checkPublic(theirPublic, p);
  checkPrivate(myPrivate, p);
  return modPow(theirPublic, myPrivate, p);
}

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

/**
 * Both sides hash the same fixed-width encoding before comparing, so a leading
 * zero byte cannot make identical secrets produce different fingerprints.
 */
function canonicalSecretHex(secret, p) {
  const modulusBytes = Math.ceil(bitLength(p) / 8);
  const hex = secret.toString(16);
  if (hex.length > modulusBytes * 2) throw new Error("Secret is larger than p.");
  return hex.padStart(modulusBytes * 2, "0");
}

/** SHA-256 fingerprint used only to confirm both sides derived the same value. */
async function fingerprint(secret, p) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    hexToBytes(canonicalSecretHex(secret, p))
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

function formatPublicValue(value) {
  const hex = value.toString(16);
  if (hex.length <= 96) return hex;
  return `${hex.slice(0, 48)}…${hex.slice(-24)} (${hex.length / 2} bytes)`;
}

function formatFingerprint(hex) {
  return hex.match(/.{1,4}/g)?.join(" ") ?? hex;
}

function ValueBox({ label, value }) {
  return (
    <div className="rounded-lg border bg-muted/10 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-xs break-all">{value}</p>
    </div>
  );
}

export function DhDemo() {
  const [state, setState] = useState({ status: "idle", result: null, error: null });
  const { status, result, error } = state;

  async function runExchange() {
    if (status === "running") return;
    setState({ status: "running", result: null, error: null });

    try {
      // Browser (Alice): keep the private value in this function only.
      const browserPrivate = randomPrivateValue(GROUP_14.p);
      const browserPublic = publicValue(browserPrivate, GROUP_14);

      // Send only the public value to the Express backend (Bob).
      const response = await apiRequest("/api/dh/exchange", {
        method: "POST",
        body: JSON.stringify({ clientPublic: browserPublic.toString(16) }),
      });

      if (
        typeof response?.group !== "string" ||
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
      if (!/^[0-9a-f]{64}$/i.test(response.serverSecretFingerprint)) {
        throw new Error("The server fingerprint is not a SHA-256 hex digest.");
      }

      // The browser derives its own copy locally; only the fingerprint is kept.
      const browserSecret = sharedSecret(serverPublic, browserPrivate, serverPrime);
      if (browserSecret <= BigInt(1) || browserSecret >= serverPrime) {
        throw new Error("The computed shared secret is out of range.");
      }
      const browserFingerprint = await fingerprint(browserSecret, serverPrime);

      setState({
        status: "success",
        error: null,
        result: {
          group: response.group,
          browserPublic,
          serverPublic,
          browserFingerprint,
          serverFingerprint: response.serverSecretFingerprint.toLowerCase(),
          match:
            browserFingerprint === response.serverSecretFingerprint.toLowerCase(),
        },
      });
    } catch (caught) {
      setState({
        status: "error",
        result: null,
        error: caught instanceof Error ? caught.message : "Exchange failed.",
      });
    }
  }

  const statusLabel = {
    idle: "Not started",
    running: "Exchange in progress",
    success: result?.match ? "Fingerprints match" : "Fingerprints differ",
    error: "Exchange failed",
  }[status];

  return (
    <Card className="border-primary/20">
      <CardHeader className="border-b">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-primary/40 text-primary">
              Demo only
            </Badge>
            <Badge variant="secondary">Browser + Express</Badge>
            <Badge variant="outline">modp14 · 2048-bit</Badge>
          </div>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="size-5 text-primary" />
            Diffie–Hellman Exchange
          </CardTitle>
          <CardDescription className="max-w-3xl">
            Browser (Alice) and Express backend (Bob) each create a public
            value. Only the public values and a SHA-256 verification fingerprint
            are shown.
          </CardDescription>
        </div>

        <div className="mt-2 flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-muted-foreground">
          <KeyRound className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            <span className="font-medium text-foreground">Private values stay local.</span>{" "}
            The shared secret is never displayed or sent. Each side hashes its
            own copy, and the fingerprints are compared.
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            <XCircle className="mt-0.5 size-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Exchange status
            </p>
            <div className="mt-1 flex items-center gap-2 text-sm font-medium">
              {status === "running" ? (
                <Loader2 className="size-4 animate-spin text-primary" />
              ) : status === "success" && result?.match ? (
                <CheckCircle2 className="size-4 text-success" />
              ) : status === "error" || result?.match === false ? (
                <XCircle className="size-4 text-destructive" />
              ) : (
                <ArrowLeftRight className="size-4 text-muted-foreground" />
              )}
              {statusLabel}
            </div>
          </div>
          <Button onClick={() => void runExchange()} disabled={status === "running"}>
            {status === "running" ? <Loader2 className="animate-spin" /> : <RefreshCw />}
            Run exchange
          </Button>
        </section>

        {!result ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 px-6 py-14 text-center">
            <ArrowLeftRight className="mb-3 size-6 text-muted-foreground" />
            <p className="font-medium">No exchange yet</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Run the browser/server exchange to compare the shared-secret
              fingerprints.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{result.group}</Badge>
              <Badge variant={result.match ? "secondary" : "destructive"}>
                {result.match ? "Verified" : "Mismatch"}
              </Badge>
            </div>

            <section className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 rounded-xl border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold">Browser (Alice)</p>
                  <Badge variant="outline" className="text-[10px]">
                    This device
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Generates a temporary private value in the browser and sends
                  only its public value to the server.
                </p>
              </div>

              <div className="space-y-2 rounded-xl border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <Server className="size-4 text-primary" />
                    Express backend (Bob)
                  </p>
                  <Badge variant="outline" className="text-[10px]">
                    Server
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Generates its own temporary private value and returns only its
                  public value and fingerprint.
                </p>
              </div>
            </section>

            <section className="space-y-3 rounded-xl border p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Public keys exchanged
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <ValueBox
                  label="Browser public key (Alice)"
                  value={formatPublicValue(result.browserPublic)}
                />
                <ValueBox
                  label="Server public key (Bob)"
                  value={formatPublicValue(result.serverPublic)}
                />
              </div>
              <p className="flex items-center justify-center gap-2 text-center text-[11px] text-muted-foreground">
                <ArrowLeftRight className="size-3.5 shrink-0 text-primary" />
                Only these public values cross the network.
              </p>
            </section>

            <section className="space-y-3 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  Shared-secret fingerprint verification
                </p>
                <Badge variant={result.match ? "secondary" : "destructive"}>
                  {result.match ? "Fingerprints match" : "Fingerprints differ"}
                </Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <ValueBox
                  label="Browser SHA-256 fingerprint"
                  value={formatFingerprint(result.browserFingerprint)}
                />
                <ValueBox
                  label="Server SHA-256 fingerprint"
                  value={formatFingerprint(result.serverFingerprint)}
                />
              </div>
              <p
                className={`flex items-center gap-1.5 text-xs font-medium ${
                  result.match ? "text-success" : "text-destructive"
                }`}
              >
                {result.match ? (
                  <CheckCircle2 className="size-3.5" />
                ) : (
                  <XCircle className="size-3.5" />
                )}
                {result.match
                  ? "Both sides derived the same shared secret."
                  : "The fingerprints did not match."}
              </p>
              <p className="text-[11px] text-muted-foreground">
                The shared secret itself is never shown or sent. This is a
                verification check, not an encryption key or a recipient-to-recipient sharing flow.
              </p>
            </section>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
