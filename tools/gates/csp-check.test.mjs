import test from "node:test";
import assert from "node:assert/strict";
import { check, parse } from "./csp-check.mjs";

const good = "script-src 'nonce-abc' 'strict-dynamic'; object-src 'none'; "
  + "base-uri 'none'; frame-ancestors 'none'; report-to csp";

test("a strict nonce policy passes with no failures", () => {
  const r = check(good);
  assert.equal(r.ok, true);
  assert.deepEqual(r.fails, []);
});

test("edge: unsafe-inline beside a nonce is tolerated, alone it fails", () => {
  const withNonce = check("script-src 'nonce-a' 'unsafe-inline'; "
    + "object-src 'none'; base-uri 'none'");
  assert.equal(withNonce.ok, true);
  const alone = check("script-src 'self' 'unsafe-inline'; object-src 'none'; "
    + "base-uri 'none'");
  assert.equal(alone.ok, false);
  assert.ok(alone.fails.includes("unsafe-inline without nonce or hash"));
});

test("edge: empty or missing policy fails and the first duplicate wins", () => {
  assert.equal(check("").ok, false);
  assert.equal(check(undefined).ok, false);
  const p = parse("script-src 'self'; script-src *");
  assert.deepEqual(p["script-src"], ["'self'"]);
});

test("wildcard, unsafe-eval and missing hardening are named", () => {
  const r = check("script-src * 'unsafe-eval'");
  assert.ok(r.fails.includes("wide source"));
  assert.ok(r.fails.includes("unsafe-eval"));
  assert.ok(r.fails.includes("base-uri missing"));
});
