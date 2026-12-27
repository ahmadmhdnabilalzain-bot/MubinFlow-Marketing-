// Every paid send goes out twice at most for the same ask of an order,
// then it is held with the reason. A fal send the provider refuses is held
// at once (the one outcome table, tools/lib/paid-call.mjs).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { matteRunpod, planFalOp, runFalOp } from "../src";
import { elevenSend } from "../src/eleven-call";
import { CLIENT, json, scripted } from "./kit";

beforeAll(() => injectGate(openGate()));
const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), "asks-"));
const ctx = (http: any, jobs: string): any => ({ client: CLIENT, key: "a:b",
  http, jobs, timeoutMs: 100, sleep: async () => {}, planId: "p", work: "piece",
  ceilings: {}, references: [], filmDelivery: "inline" });
const posts = (seen: { method: string }[]) =>
  seen.filter((r) => r.method === "POST").length;

const fal = (c: any) => runFalOp(c, planFalOp("nano_banana_3",
  "generate", { prompt: "a loaf" },
  { check: { notes: [], sections: [] } }) as any);

describe("fal (picture, symbol, film, dub)", () => {
  it("a refused request is held at once, in the provider's words",
    async () => {
      const s = scripted(() => json(400, { detail: "the maker is down" }));
      const jobs = dir();
      const out: any[] = [];
      for (let i = 0; i < 4; i++) {
        out.push(await withUsage({ job: "INT-asks" }, () =>
          fal(ctx(s.http, jobs))));
      }
      expect(posts(s.seen)).toBe(1);
      expect(out[3].ok).toBe(false);
      expect(out[3].message).toContain("HTTP 400");
    });

  it("is another ask for another order", async () => {
    const s = scripted(() => json(400, { detail: "down" }));
    const jobs = dir();
    for (const job of ["INT-a", "INT-a", "INT-b"]) {
      await withUsage({ job }, () => fal(ctx(s.http, jobs)));
    }
    expect(posts(s.seen)).toBe(2);
  });

  it("does not count a refused key: nothing was bought", async () => {
    const s = scripted(() => json(401, { detail: "no" }));
    const jobs = dir();
    for (let i = 0; i < 4; i++) await fal(ctx(s.http, jobs));
    expect(posts(s.seen)).toBe(4);
  });
});

const DOORS = {
  "elevenlabs (voice, music, effects, dub)": (c: any) => elevenSend(c,
    { method: "POST", path: "/v1/music", json: { prompt: "a tune" } }),
};

describe.each(Object.entries(DOORS))("%s", (_name, send) => {
  it("is sent twice at most, then held with the reason", async () => {
    const s = scripted(() => json(400, { detail: "the maker is down" }));
    const jobs = dir();
    const out: any[] = [];
    for (let i = 0; i < 5; i++) {
      out.push(await withUsage({ job: "INT-asks" }, () =>
        send(ctx(s.http, jobs))));
    }
    expect(posts(s.seen)).toBe(2);
    expect(out[4].ok).toBe(false);
    expect(out[4].message).toContain("failed twice");
    expect(out[4].message).toContain("HTTP 400");
  });

  it("is another ask for another order", async () => {
    const s = scripted(() => json(400, { detail: "down" }));
    const jobs = dir();
    for (const job of ["INT-a", "INT-a", "INT-a", "INT-b"]) {
      await withUsage({ job }, () => send(ctx(s.http, jobs)));
    }
    expect(posts(s.seen)).toBe(3);
  });

  it("does not count a refused key: nothing was bought", async () => {
    const s = scripted(() => json(401, { detail: "no" }));
    const jobs = dir();
    for (let i = 0; i < 4; i++) await send(ctx(s.http, jobs));
    expect(posts(s.seen)).toBe(4);
  });
});

it("a cut-out on the GPU is sent twice at most", async () => {
  const jobs = dir(), src = path.join(jobs, "in.mov");
  fs.writeFileSync(src, "film");
  const s = scripted(() => json(400, { error: "no worker" }));
  const d = { key: "k", endpointId: "e", http: s.http, jobs,
    secondsPerFrame: 1, sleep: async () => {}, write: async () => {},
    transfer: { share: async () => "https://s/in",
      fetch: async () => new Uint8Array([1]), discard: async () => {},
      slot: async () => ({ put: "https://s/p", get: "https://s/g" }) } };
  const job = { mode: "film" as const, src, outDir: jobs, frames: 10 };
  let out: any;
  for (let i = 0; i < 4; i++) out = await matteRunpod(d, job);
  expect(posts(s.seen)).toBe(2);
  expect(out.message).toContain("failed twice");
});

// Every file of this package that sends a POST, and what holds it to two.
// A new one fails here until it is under the limit or named with a reason.
const SENDS: Record<string, string> = {
  "queue-film.ts": "paidCall: every fal send (picture, symbol, film, dub)",
  "eleven-call.ts": "limited: elevenSend",
  "eleven-common.ts": "paidCall: the adapters' voice and music",
  "google-common.ts": "limited: google pictures and film",
  "stt-scribe.ts": "limited: transcription",
  "stt-gemini.ts": "limited: the second transcription",
  "runpod-studio-film.ts": "limited: a new film on the GPU studio",
  "matte-runpod.ts": "limited: a new cut-out on the GPU",
  "eleven-convert.ts": "through elevenSend",
  "eleven-dub.ts": "through elevenSend",
  "eleven-pron.ts": "through elevenSend",
  "eleven-speak.ts": "through elevenSend",
};

it("lists every door that sends, each under the limit", () => {
  const src = path.join(import.meta.dirname, "../src");
  const text = (f: string) => fs.readFileSync(path.join(src, f), "utf8");
  const found = fs.readdirSync(src).filter((f) => f.endsWith(".ts")
    && /method: ("POST"|s\.method)|call\(d, "POST"/.test(text(f))).sort();
  expect(found).toEqual(Object.keys(SENDS).sort());
  for (const [file, how] of Object.entries(SENDS)) {
    expect(text(file), file).toContain(how.startsWith("limited")
      ? "limited(" : how.startsWith("paidCall") ? "paidCall("
        : "elevenSend(");
  }
});
