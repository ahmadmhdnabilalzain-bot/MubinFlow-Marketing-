import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { sign } from "./worker.mjs";

const env = () => {
  const put = [];
  return { put, SIGNING_KEY: "k", TOKEN_SHA256: "x",
    BUCKET: { put: async (k) => put.push(k), get: async () => null } };
};
const NOW = () => 1_000_000;
const url = async (key, method) => {
  const exp = 2000;
  const sig = await sign("k", key, method, exp);
  return `https://f.test/o/${key}?exp=${exp}&sig=${sig}`;
};

test("a chunked PUT, with no length, is refused", async () => {
  const e = env();
  const res = await worker.fetch(new Request(await url("a.bin", "PUT"),
    { method: "PUT", headers: { "transfer-encoding": "chunked" } }),
  e, {}, NOW);
  assert.equal(res.status, 411);
  assert.deepEqual(e.put, []);
});

test("a PUT with a whole length is stored", async () => {
  const e = env();
  const res = await worker.fetch(new Request(await url("a.bin", "PUT"),
    { method: "PUT", body: "abc",
      headers: { "content-length": "3" } }), e, {}, NOW);
  assert.equal(res.status, 200);
  assert.deepEqual(e.put, ["a.bin"]);
});

test("a path with a bad escape answers 400", async () => {
  const res = await worker.fetch(new Request(
    "https://f.test/o/%E0%A4%A?exp=2000&sig=1"), env(), {}, NOW);
  assert.equal(res.status, 400);
});

test("an object request without a key says so", async () => {
  const res = await worker.fetch(new Request(
    "https://f.test/o/a?exp=2000&sig=1"), { BUCKET: {} }, {}, NOW);
  assert.equal(res.status, 503);
});

// HTTP/2 has no transfer-encoding: an unsized stream shows as a body
test("review-gateway: a body with no length is refused", async () => {
  const e = env();
  const res = await worker.fetch(new Request(await url("a.bin", "PUT"),
    { method: "PUT", body: "abc" }), e, {}, NOW);
  assert.equal(res.status, 411);
  assert.deepEqual(e.put, []);
});

test("review-gateway: an empty PUT with no body still passes", async () => {
  const e = env();
  const res = await worker.fetch(new Request(await url("a.bin", "PUT"),
    { method: "PUT" }), e, {}, NOW);
  assert.equal(res.status, 200);
});
