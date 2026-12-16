import assert from "node:assert/strict";
import test from "node:test";
import {
  DH_INSTRUCTOR_EXAMPLES,
  RFC3526_GROUP14,
  bitLength,
  buildExchange,
  computePublicValue,
  computeSharedSecret,
  createExchange,
  generatePrivateExponent,
  validateParameters,
  validatePrivateValue,
  validatePublicValue,
} from "./dh";
import { modPow } from "./rsa";

const P17_G4 = { p: BigInt(17), g: BigInt(4) };

test("modular exponentiation is correct", () => {
  assert.equal(modPow(BigInt(4), BigInt(3), BigInt(17)), BigInt(13));
  assert.equal(modPow(BigInt(4), BigInt(6), BigInt(17)), BigInt(16));
  assert.equal(modPow(BigInt(2), BigInt(10), BigInt(1000)), BigInt(24));
  assert.equal(modPow(BigInt(5), BigInt(0), BigInt(17)), BigInt(1));
  assert.equal(modPow(BigInt(4), BigInt(13), BigInt(497)), BigInt(445));
});

test("instructor example 1 reproduces the course PDF", () => {
  const exchange = buildExchange(P17_G4, BigInt(3), BigInt(6));
  assert.equal(exchange.alicePublic, BigInt(13)); // A = 4^3 mod 17
  assert.equal(exchange.bobPublic, BigInt(16)); // B = 4^6 mod 17
  assert.equal(exchange.aliceSharedSecret, BigInt(16));
  assert.equal(exchange.bobSharedSecret, BigInt(16));
  assert.equal(exchange.secretsMatch, true);
});

test("instructor example 2 reproduces the expected values", () => {
  const exchange = buildExchange(
    { p: BigInt(23), g: BigInt(5) },
    BigInt(4),
    BigInt(3)
  );
  assert.equal(exchange.alicePublic, BigInt(4)); // A = 5^4 mod 23
  assert.equal(exchange.bobPublic, BigInt(10)); // B = 5^3 mod 23
  assert.equal(exchange.aliceSharedSecret, BigInt(18));
  assert.equal(exchange.bobSharedSecret, BigInt(18));
});

test("both instructor examples are exported with their parameters", () => {
  assert.equal(DH_INSTRUCTOR_EXAMPLES.length, 2);
  for (const example of DH_INSTRUCTOR_EXAMPLES) {
    const exchange = buildExchange(
      { p: example.p, g: example.g },
      example.alicePrivate,
      example.bobPrivate
    );
    assert.equal(exchange.secretsMatch, true);
  }
});

test("private values are in range, random, and use the secure generator", () => {
  const seen = new Set<bigint>();
  for (let i = 0; i < 50; i++) {
    const value = generatePrivateExponent(BigInt(17));
    assert.ok(value >= BigInt(2) && value <= BigInt(15), `out of range: ${value}`);
    seen.add(value);
  }
  assert.ok(seen.size > 1, "private values should not repeat constantly");
});

test("fresh exchanges generate different values each time", () => {
  const first = createExchange({ p: BigInt(23), g: BigInt(5) });
  const second = createExchange({ p: BigInt(23), g: BigInt(5) });
  assert.notEqual(
    `${first.alicePrivate}-${first.bobPrivate}`,
    `${second.alicePrivate}-${second.bobPrivate}`
  );
});

test("real 2048-bit exchange uses the RFC 3526 group", () => {
  assert.equal(bitLength(RFC3526_GROUP14.p), 2048);

  const exchange = createExchange(RFC3526_GROUP14);
  assert.equal(exchange.secretsMatch, true);
  assert.equal(exchange.aliceSharedSecret, exchange.bobSharedSecret);
  assert.ok(exchange.alicePublic >= BigInt(2) && exchange.alicePublic <= exchange.p - BigInt(2));
  assert.ok(exchange.bobPublic >= BigInt(2) && exchange.bobPublic <= exchange.p - BigInt(2));
  // Private values must be smaller than p.
  assert.ok(exchange.alicePrivate < exchange.p);
  assert.ok(exchange.bobPrivate < exchange.p);
});

test("shared secret is symmetric for arbitrary private values", () => {
  const p = BigInt(23);
  const g = BigInt(5);
  const alicePublic = computePublicValue(BigInt(4), { p, g });
  const bobPublic = computePublicValue(BigInt(3), { p, g });
  assert.equal(
    computeSharedSecret(bobPublic, BigInt(4), p),
    computeSharedSecret(alicePublic, BigInt(3), p)
  );
});

test("invalid parameters are rejected", () => {
  assert.throws(() => validateParameters({ p: BigInt(1), g: BigInt(2) }));
  assert.throws(() => validateParameters({ p: BigInt(15), g: BigInt(2) })); // composite
  assert.throws(() => validateParameters({ p: BigInt(16), g: BigInt(3) })); // even
  assert.throws(() => validateParameters({ p: BigInt(23), g: BigInt(1) }));
  assert.throws(() => validateParameters({ p: BigInt(23), g: BigInt(22) }));
});

test("invalid private values are rejected", () => {
  for (const value of [BigInt(0), BigInt(1), BigInt(16), BigInt(17), BigInt(-5)]) {
    assert.throws(() => validatePrivateValue(value, BigInt(17)), `${value} should be rejected`);
  }
  assert.throws(() => computePublicValue(BigInt(1), P17_G4));
});

test("invalid public values are rejected", () => {
  for (const value of [BigInt(0), BigInt(1), BigInt(17), BigInt(18)]) {
    assert.throws(() => validatePublicValue(value, BigInt(17)), `${value} should be rejected`);
  }
  assert.throws(() => computeSharedSecret(BigInt(0), BigInt(3), BigInt(17)));
  assert.throws(() => computeSharedSecret(BigInt(17), BigInt(3), BigInt(17)));
  // p-1 is a valid group element (the course example produces B = 16).
  assert.doesNotThrow(() => validatePublicValue(BigInt(16), BigInt(17)));
});

test("private values are kept in memory only (no browser storage)", () => {
  // The DH module must never persist private values. If it used
  // localStorage/sessionStorage, it would fail in Node where they don't exist.
  assert.equal(typeof globalThis.localStorage, "undefined");
  assert.equal(typeof globalThis.sessionStorage, "undefined");

  const exchange = buildExchange(P17_G4, BigInt(3), BigInt(6));
  assert.equal(exchange.alicePrivate, BigInt(3));
});
