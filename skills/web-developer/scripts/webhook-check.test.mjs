import test from "node:test";
import assert from "node:assert/strict";
import { sign, verify } from "./webhook-check.mjs";

const secret = "whsec_demo";
const ts = 1_800_000_000;
const body = Buffer.from('{"id":"evt_1","amount":100}');

test("a signature over the raw body inside the window passes", () => {
  const signature = sign(secret, ts, body);
  const r = verify({ secret, timestamp: ts, signature, body, now: ts + 60 });
  assert.equal(r.ok, true);
});

test("edge: a re-serialised body with new spacing fails", () => {
  const signature = sign(secret, ts, body);
  const pretty = Buffer.from(JSON.stringify(JSON.parse(body), null, 2));
  const r = verify({ secret, timestamp: ts, signature, body: pretty,
    now: ts });
  assert.equal(r.ok, false);
  assert.match(r.reason, /mismatch/);
});

test("edge: a stale timestamp and a short signature fail safely", () => {
  const signature = sign(secret, ts, body);
  const stale = verify({ secret, timestamp: ts, signature, body,
    now: ts + 301 });
  assert.equal(stale.ok, false);
  assert.match(stale.reason, /stale/);
  const short = verify({ secret, timestamp: ts, signature: "abcd", body,
    now: ts });
  assert.equal(short.ok, false);
  assert.match(short.reason, /length/);
});
