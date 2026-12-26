// Money that has been spent stays on the record, and a finished file is
// not thrown away over one failed read. Providers are scripted.
import { beforeAll, describe, expect, it } from "vitest";
import { falSpec } from "../src/adapter-fal";
import { runQueued } from "../src/queue-film";
import { elevenTools } from "../src/route-eleven";
import { matteRunpod, type RunpodDeps } from "../src/matte-runpod";
import type { CallContext, Http } from "../src/types";
import { CLIENT, falQueue, json, MP4, rig as host, scripted }
  from "./kit";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";

// these fakes make with the gate open; its rules: make-gate.test.ts
beforeAll(() => injectGate(openGate()));

const ctx = (http: Http): CallContext => ({ client: "demo-bakery",
  planId: "plan-call-1",
  work: "piece", key: "stand-in-key", http, timeoutMs: 1000,
  sleep: async () => {}, ceilings: {}, filmDelivery: "inline",
  references: [] });

describe("a dub whose later step fails", () => {
  it("still says what the project cost", async () => {
    const s = scripted(
      (q) => q.url.endsWith("/v1/dubbing/project")
        ? json(201, { project_id: "p1", status: "queued" }) : undefined,
      (q) => q.url.endsWith("/p1/language")
        ? json(422, { detail: "no such language" }) : undefined);
    const h = await host({ http: s.http, mayLeave: async () => true });
    const put: any = await h.files.put(CLIENT, { purpose: "media",
      extension: "mp4", bytes: MP4 });
    const r: any = await elevenTools(h.opts).dub(CLIENT, { ref: put.ref,
      seconds: 8, languages: ["ar"], planId: "plan-call-1" });
    expect(r.ok).toBe(false);
    expect(r.charged?.cost).toBeGreaterThan(0);
  });
});

describe("a dub job", () => {
  it("buys a language named twice once, and keeps the charge", async () => {
    const s = scripted(
      (q) => q.url.endsWith("/v1/dubbing/project")
        ? json(201, { project_id: "p1", status: "queued" }) : undefined,
      (q) => q.url.endsWith("/p1/language") ? json(200, { language_id:
        "l1", status: "queued" }) : undefined,
      (q) => q.url.endsWith("/p1/language/l1") ? json(200, { language_id:
        "l1", status: "completed", outputs: { lossless_audio:
        "https://signed.example.test/dub.flac" } }) : undefined,
      (q) => q.url.endsWith("/dub.flac")
        ? { status: 200, headers: {}, body: MP4 } : undefined);
    const h = await host({ http: s.http, mayLeave: async () => true });
    const put: any = await h.files.put(CLIENT, { purpose: "media",
      extension: "mp4", bytes: MP4 });
    const r: any = await elevenTools(h.opts).dub(CLIENT, { ref: put.ref,
      seconds: 8, languages: ["ar", "ar"], planId: "plan-call-1" });
    expect(r.ok).toBe(true);
    expect(s.seen.filter((q) => q.url.endsWith("/p1/language")))
      .toHaveLength(1);
  });
});

describe("a finished film", () => {
  it("is fetched again when one read fails", async () => {
    const q = falQueue("video");
    let failed = 0;
    const http: Http = async (r) => {
      if (r.url.endsWith("/requests/r-1") && failed++ === 0) {
        throw new Error("connection reset");
      }
      return q.http(r);
    };
    const got = await runQueued(ctx(http),
      falSpec("stand/in", {}, "film"), "fal");
    expect(got.ok).toBe(true);
    expect(q.seen.filter((r) => r.method === "POST")).toHaveLength(1);
  });
});

const rig = (http: Http, more: Partial<RunpodDeps> = {}): RunpodDeps => ({
  http, key: "stand-in-key", endpointId: "e1", sleep: async () => {},
  secondsPerFrame: 1, read: async () => MP4, write: async () => {},
  transfer: { share: async () => "https://t.example.test/in",
    slot: async () => ({ put: "https://t.example.test/put",
      get: "https://t.example.test/get" }),
    fetch: async () => MP4 }, ...more });
const job = { mode: "film" as const, frames: 10, src: "film.mp4",
  outDir: "out" };
const done = json(200, { status: "COMPLETED", executionTime: 4000,
  output: { ok: true, frames: 10 } });
const run = json(200, { id: "j1", status: "IN_QUEUE" });

describe("a paid cut-out job", () => {
  it("is still read after one failed status read", async () => {
    let reads = 0;
    const http: Http = async (r) => {
      if (r.url.endsWith("/run")) return run;
      return reads++ === 0 ? json(502, {}) : done;
    };
    const r = await matteRunpod(rig(http), job as never);
    expect(r.ok).toBe(true);
  });
  it("says the charge is unknown when its status cannot be read",
    async () => {
      const http: Http = async (r) => r.url.endsWith("/run") ? run
        : json(502, {});
      const r: any = await matteRunpod(rig(http), job as never);
      expect(r).toMatchObject({ ok: false, chargeUnknown: true });
    });
  it("keeps the charge when the result cannot be fetched", async () => {
    const http: Http = async (r) => r.url.endsWith("/run") ? run : done;
    const d = rig(http);
    d.transfer.fetch = async () => { throw new Error("gone"); };
    const r: any = await matteRunpod(d, job as never);
    expect(r.ok).toBe(false);
    expect(r.charged).toBeGreaterThan(0);
  });
});
