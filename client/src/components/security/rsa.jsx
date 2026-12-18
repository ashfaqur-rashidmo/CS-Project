"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Fingerprint,
  KeyRound,
  Loader2,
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
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Real RSA encryption with the Web Crypto API.
//
// Nothing here is computed with hand-written number theory: the browser's
// native implementation generates the primes, does the modular
// exponentiation, and applies the standard padding.
//
//   RSA-OAEP -> public-key encryption (padding: Optimal Asymmetric
//               Encryption Padding) with SHA-256.
//
// Only small payloads can be encrypted directly with RSA-OAEP (for a
// 2048-bit key with SHA-256 the limit is 190 bytes). That is exactly why a
// real vault encrypts the file with AES-256-GCM and only wraps the small AES
// key with RSA.
// ---------------------------------------------------------------------------

export const RSA_MODULUS_LENGTH = 2048;
export const RSA_PUBLIC_EXPONENT = 65537;
// Web Crypto expects the exponent as a big-endian byte array: 65537 = 0x010001.
const RSA_PUBLIC_EXPONENT_BYTES = new Uint8Array([0x01, 0x00, 0x01]);

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

/** Maximum number of bytes RSA-OAEP (SHA-256) can encrypt for this key size. */
export function getRsaOaepMaxMessageBytes(modulusLength = RSA_MODULUS_LENGTH) {
  // modulus in bytes - 2 * hash length - 2
  return modulusLength / 8 - 2 * 32 - 2;
}

function getCrypto() {
  if (!globalThis.crypto?.subtle) {
    throw new Error("The Web Crypto API is not available in this browser.");
  }
  return globalThis.crypto;
}

/**
 * Generates a real 2048-bit RSA-OAEP key pair.
 * The private key is non-extractable: it cannot be exported or serialized,
 * and it lives only in memory for this page.
 */
export function generateRsaOaepKeyPair() {
  return getCrypto().subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: RSA_MODULUS_LENGTH,
      publicExponent: RSA_PUBLIC_EXPONENT_BYTES,
      hash: "SHA-256",
    },
    false, // the private key cannot be exported
    ["encrypt", "decrypt"]
  );
}

/** Encrypts UTF-8 text with the RSA-OAEP public key. */
export async function rsaEncryptText(publicKey, text) {
  const bytes = textEncoder.encode(text);
  const maxBytes = getRsaOaepMaxMessageBytes();

  if (bytes.length > maxBytes) {
    throw new Error(
      `Message is too long for RSA-OAEP (${bytes.length} bytes, maximum ${maxBytes}). ` +
        "Real applications encrypt the file with AES and only wrap the AES key with RSA."
    );
  }

  const encrypted = await getCrypto().subtle.encrypt(
    { name: "RSA-OAEP" },
    publicKey,
    bytes
  );
  return new Uint8Array(encrypted);
}

/** Decrypts RSA-OAEP ciphertext with the private key. */
export async function rsaDecryptText(privateKey, ciphertext) {
  const decrypted = await getCrypto().subtle.decrypt(
    { name: "RSA-OAEP" },
    privateKey,
    ciphertext
  );
  return textDecoder.decode(decrypted);
}

/** SHA-256 fingerprint of a public key (over its SPKI encoding), as hex. */
export async function getPublicKeyFingerprint(publicKey) {
  const spki = await getCrypto().subtle.exportKey("spki", publicKey);
  const digest = await getCrypto().subtle.digest("SHA-256", spki);
  return bytesToHex(new Uint8Array(digest));
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Groups a hex string in blocks of four characters for readability. */
export function formatFingerprint(fingerprint) {
  return fingerprint.match(/.{1,4}/g)?.join(" ") ?? fingerprint;
}

function shortenHex(hex, maxLength = 80) {
  if (!hex) return "—";
  return hex.length <= maxLength ? hex : `${hex.slice(0, maxLength)}…`;
}

// --- UI --------------------------------------------------------------------

export function RsaDemo() {
  const [oaepKeys, setOaepKeys] = useState(null);
  const [fingerprint, setFingerprint] = useState("");
  const [message, setMessage] = useState("SecureVault keeps my files private.");
  const [ciphertext, setCiphertext] = useState(null);
  const [decryptedMessage, setDecryptedMessage] = useState("");
  const [busyAction, setBusyAction] = useState(null);
  const [error, setError] = useState(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const isBusy = busyAction !== null;
  const messageBytes = textEncoder.encode(message).length;
  const maxMessageBytes = getRsaOaepMaxMessageBytes();

  async function run(action, task) {
    if (isBusy) return;
    setBusyAction(action);
    setError(null);
    try {
      await task();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setBusyAction(null);
    }
  }

  function handleGenerateKeys() {
    return run("keys", async () => {
      const oaep = await generateRsaOaepKeyPair();
      setOaepKeys(oaep);
      setFingerprint(await getPublicKeyFingerprint(oaep.publicKey));
      setCiphertext(null);
      setDecryptedMessage("");
    });
  }

  function handleEncrypt() {
    if (!oaepKeys) return;
    return run("encrypt", async () => {
      const encrypted = await rsaEncryptText(oaepKeys.publicKey, message);
      setCiphertext(encrypted);
      setDecryptedMessage("");
    });
  }

  function handleDecrypt() {
    if (!oaepKeys || !ciphertext) return;
    return run("decrypt", async () => {
      setDecryptedMessage(await rsaDecryptText(oaepKeys.privateKey, ciphertext));
    });
  }

  return (
    <Card className="border-primary/20">
      <CardHeader className="border-b">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-primary/40 text-primary">
              RSA-2048
            </Badge>
            <Badge variant="secondary">RSA-OAEP</Badge>
            <Badge variant="outline">SHA-256</Badge>
            <Badge variant="outline">Client-side only</Badge>
          </div>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="size-5 text-primary" />
            RSA Encryption and Decryption
          </CardTitle>
          <CardDescription className="max-w-3xl">
            Uses the browser&apos;s native RSA implementation with 2048-bit
            keys, RSA-OAEP padding, and SHA-256. This demo encrypts short text
            only; the key pair is generated in this browser and never leaves it.
          </CardDescription>
        </div>

        <div className="mt-2 flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-muted-foreground">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            <span className="font-medium text-foreground">Demonstration only.</span>{" "}
            RSA-OAEP has a small plaintext limit and is not used to encrypt
            files here. Large files are encrypted in the browser with AES-256-GCM.
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Step 1: key pair */}
        <section className="space-y-3 rounded-xl border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">1 · Key pair</p>
              <p className="text-xs text-muted-foreground">
                2048-bit RSA-OAEP key pair for encryption and decryption.
              </p>
            </div>
            <Button onClick={handleGenerateKeys} disabled={isBusy}>
              {busyAction === "keys" ? <Loader2 className="animate-spin" /> : <RefreshCw />}
              Generate RSA key pair
            </Button>
          </div>

          <div className="rounded-lg border bg-muted/10 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">RSA-OAEP public key</p>
              <Badge variant="outline" className="text-[10px]">
                public key
              </Badge>
            </div>
            <p className="mt-1 flex items-start gap-1.5 font-mono text-xs break-all">
              <Fingerprint className="mt-0.5 size-3.5 shrink-0 text-primary" />
              {fingerprint ? formatFingerprint(fingerprint) : "No key generated yet"}
            </p>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Fingerprint: SHA-256 of the public key. The private key is a
              non-extractable CryptoKey held in memory only for this demo.
            </p>
          </div>
        </section>

        {/* Step 2: encryption */}
        <section className="space-y-3 rounded-xl border p-4">
          <div>
            <p className="text-sm font-semibold">2 · Encrypt and decrypt</p>
            <p className="text-xs text-muted-foreground">
              RSA-OAEP with SHA-256. Maximum {maxMessageBytes} bytes.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rsa-message">Message</Label>
            <Textarea
              id="rsa-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="min-h-20"
            />
            <p
              className={cn(
                "text-[11px]",
                messageBytes > maxMessageBytes
                  ? "text-destructive"
                  : "text-muted-foreground"
              )}
            >
              {messageBytes} / {maxMessageBytes} bytes
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={handleEncrypt}
              disabled={!oaepKeys || isBusy || messageBytes > maxMessageBytes}
            >
              {busyAction === "encrypt" ? <Loader2 className="animate-spin" /> : <LockKeyhole />}
              Encrypt with public key
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={handleDecrypt}
              disabled={!ciphertext || isBusy}
            >
              {busyAction === "decrypt" ? <Loader2 className="animate-spin" /> : <UnlockKeyhole />}
              Decrypt with private key
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              {ciphertext ? (
                <CheckCircle2 className="size-3.5 text-success" />
              ) : (
                <XCircle className="size-3.5" />
              )}
              {ciphertext ? "Encryption complete" : "Waiting for encryption"}
            </span>
            <span className="flex items-center gap-1.5">
              {decryptedMessage ? (
                decryptedMessage === message ? (
                  <CheckCircle2 className="size-3.5 text-success" />
                ) : (
                  <XCircle className="size-3.5 text-destructive" />
                )
              ) : (
                <XCircle className="size-3.5" />
              )}
              {decryptedMessage
                ? decryptedMessage === message
                  ? "Decryption verified"
                  : "Decryption mismatch"
                : "Waiting for decryption"}
            </span>
          </div>

          <ValueBox label="Ciphertext (hex)" value={shortenHex(ciphertext ? bytesToHex(ciphertext) : "")} />

          <div className="rounded-lg border bg-muted/10 p-3">
            <p className="text-xs text-muted-foreground">Recovered message</p>
            <p className="mt-1 font-mono text-sm break-all">
              {decryptedMessage || "—"}
            </p>
            {decryptedMessage && (
              <p
                className={cn(
                  "mt-2 flex items-center gap-1.5 text-xs font-medium",
                  decryptedMessage === message ? "text-success" : "text-destructive"
                )}
              >
                {decryptedMessage === message ? (
                  <>
                    <CheckCircle2 className="size-3.5" /> Matches the original message
                  </>
                ) : (
                  <>
                    <XCircle className="size-3.5" /> Does not match the original message
                  </>
                )}
              </p>
            )}
          </div>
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
                Parameters behind these operations.
              </p>
            </div>
            {showAdvanced ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>

          {showAdvanced && (
            <div className="space-y-3 border-t p-4 text-sm">
              <DetailRow label="Encryption scheme" value="RSA-OAEP" />
              <DetailRow label="Modulus length" value={`${RSA_MODULUS_LENGTH} bits`} />
              <DetailRow label="Public exponent" value={String(RSA_PUBLIC_EXPONENT)} />
              <DetailRow label="Hash function" value="SHA-256" />
              <DetailRow label="OAEP message limit" value={`${maxMessageBytes} bytes`} />
              <DetailRow
                label="Key storage"
                value="CryptoKey objects in memory (private key non-extractable, never persisted)"
              />
              <DetailRow
                label="Fingerprint"
                value="SHA-256 of the public key (SPKI), shown in hex"
              />
              <p className="rounded-lg bg-muted/20 p-3 text-xs text-muted-foreground">
                Prime generation, modular exponentiation, and padding all happen
                inside the browser&apos;s native cryptographic library - no RSA
                math is written by hand here. RSA-OAEP can only encrypt small
                values, which is why real systems use it to protect an AES key
                rather than a whole file.
              </p>
            </div>
          )}
        </section>
      </CardContent>
    </Card>
  );
}

function ValueBox({ label, value }) {
  return (
    <div className="rounded-lg border bg-muted/10 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-xs break-all">{value}</p>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2 last:border-b-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
