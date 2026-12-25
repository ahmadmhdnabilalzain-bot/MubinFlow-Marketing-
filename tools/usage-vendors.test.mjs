import test from "node:test";
import { plantBrief } from "./lib/brief-fixture.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { estimateCall, isPaid, readRequest } from "./lib/usage-meter.mjs";
import { gatedFetch, readUsage, withUsage, writeCap } from
  "./lib/usage.mjs";

const rq = (url, method = "GET", body) => readRequest(url, method, body);

test("a Mailgun send is paid and priced per email; a domain call is not",
  () => {
    const send = rq("https://api.mailgun.net/v3/mg.example.ae/messages",
      "POST", "x");
    assert.equal(isPaid(send), true);
    assert.equal(estimateCall(send).micros, 700);
    assert.equal(isPaid(rq("https://api.eu.mailgun.net/v4/domains/a.ae")),
      false);
  });

test("X reads and writes are priced", () => {
  assert.equal(estimateCall(rq("https://api.x.com/2/tweets/1")).micros,
    5000);
  assert.equal(estimateCall(rq("https://api.x.com/2/tweets", "POST", "{}"))
    .micros, 15_000);
});

test("4ic: a ScrapeCreators call is refused, sent nowhere, no price kept",
  async () => {
    const sent = [];
    const real = globalThis.fetch;
    globalThis.fetch = async (u) => {
      sent.push(u);
      return new Response("{}");
    };
    try {
      for (const p of ["instagram/profile", "tiktok/profile"]) {
        await assert.rejects(gatedFetch(
          `https://api.scrapecreators.com/v1/${p}`), /on hold \(LEDGER 4ic\)/);
      }
    } finally { globalThis.fetch = real; }
    assert.deepEqual(sent, []);
    assert.equal(estimateCall(rq("https://api.scrapecreators.com/v1/x"))
      .micros, null);
  });

test("the gateway files a vendor call under its order", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vend-"));
  const dir = path.join(root, "internal", "INT-vend");
  fs.mkdirSync(dir, { recursive: true });
  plantBrief(root, "o-vend");
  writeCap(dir, 1);
  const real = globalThis.fetch;
  globalThis.fetch = async () => new Response("{}", { status: 200,
    headers: { "content-type": "application/json" } });
  try {
    await withUsage({ job: "INT-vend", step: "send",
    role: "social-media-manager",
      root, order: "o-vend" }, () => gatedFetch(
      "https://api.x.com/2/tweets/1"));
  } finally { globalThis.fetch = real; }
  const [l] = readUsage(dir);
  assert.equal(l.provider, "x");
  assert.equal(l.costUsd, 0.005);
  assert.equal(l.order, "o-vend");
  assert.equal(l.agent, undefined);
});
