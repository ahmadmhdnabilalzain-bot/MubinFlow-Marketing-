// A hung call gives up, and a paid job whose answer was lost is looked
// up and collected, never bought again. RunPod and fal are scripted.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";
import { filmSite, matteRunpod, planFalOp, runFalOp } from "../src";
import { CLIENT, falQueue, json, scripted } from "./kit";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "paid-jobs-"));
const dirs = (name: string) => path.join(root, name);
const bytes = (o: object) => ({ status: 200, headers: {},
  body: new TextEncoder().encode(JSON.stringify(o)) });
const posts = (seen: string[]) => seen.filter((s) => s.startsWith("POST"));

beforeAll(() => injectGate(openGate()));

const film = { url: "https://example.test/", width: 800, height: 600,
  seconds: 5, frames: 5 };
const filmed = bytes({ status: "COMPLETED", output: { ok: true,
  video_b64: "AAAA", frames_b64: [], seconds: 5 } });

describe("the site film", () => {
  const deps = (http: any, jobs: string) => ({ endpointId: "e", key: "k",
    http, jobs, requestMs: 30, sleep: async () => {} });

  it("gives up on a call that never answers", async () => {
    const out = await filmSite(film, deps(() => new Promise(() => {}),
      dirs("hung")));
    expect(out.ok).toBe(false);
  });

  it("collects the job it sent when the status was lost", async () => {
    const seen: string[] = [];
    let down = true;
    const http = async (r: any) => {
      seen.push(`${r.method} ${r.url}`);
      if (r.method === "POST") return bytes({ id: "j1" });
      if (down) throw new Error("socket hang up");
      return filmed;
    };
    expect((await filmSite(film, deps(http, dirs("lost")))).ok).toBe(false);
    down = false;
    expect((await filmSite(film, deps(http, dirs("lost")))).ok).toBe(true);
    expect(posts(seen)).toHaveLength(1);
  });

  it("does not send again after a submit that got no answer", async () => {
    let sent = 0;
    const http = async () => { sent++; throw new Error("socket hang up"); };
    await filmSite(film, deps(http, dirs("unknown")));
    const out = await filmSite(film, deps(http, dirs("unknown")));
    expect(out.ok ? "" : out.message).toContain("not bought again");
    expect(sent).toBe(1);
  });
});

describe("the film cut-out", () => {
  const src = path.join(root, "in.mov");
  fs.writeFileSync(src, "film");
  const gone: string[] = [];
  const deps = (http: any, jobs: string, more: object = {}) => ({
    key: "k", endpointId: "e", http, jobs, secondsPerFrame: 1,
    requestMs: 30, sleep: async () => {}, write: async () => {},
    transfer: { share: async () => "https://s/in", fetch: async () =>
      new Uint8Array([1]), slot: async () => ({ put: "https://s/put",
      get: "https://s/out" }), discard: async (u: string) => {
      gone.push(u); } }, ...more });
  const job = { mode: "film" as const, src, outDir: root, frames: 10 };

  it("gives up on a hung upload and removes what it made", async () => {
    gone.length = 0;
    const d = deps(async () => bytes({}), dirs("m-hung"), { moveMs: 20 });
    d.transfer.share = () => new Promise<string>(() => {});
    const out = await matteRunpod(d, job);
    expect(out.ok).toBe(false);
    expect(gone).toEqual(["https://s/out"]);
  });

  it("collects the job it sent, and then removes the film", async () => {
    gone.length = 0;
    const seen: string[] = [];
    let down = true;
    const http = async (r: any) => {
      seen.push(`${r.method} ${r.url}`);
      if (r.method === "POST") return bytes({ id: "m1" });
      if (down) throw new Error("socket hang up");
      return bytes({ status: "COMPLETED", executionTime: 2000,
        output: { ok: true } });
    };
    expect((await matteRunpod(deps(http, dirs("m")), job)).ok).toBe(false);
    expect(gone).toEqual([]);
    down = false;
    expect((await matteRunpod(deps(http, dirs("m")), job)).ok).toBe(true);
    expect(posts(seen)).toHaveLength(1);
    expect(gone).toEqual(["https://s/in", "https://s/out"]);
  });
});

describe("a queued picture", () => {
  const op = () => planFalOp("nano_banana_3", "generate",
    { prompt: "a loaf" }, { check: { notes: [], sections: [] } }) as any;
  const ctx = (http: unknown, jobs: string) => ({ client: CLIENT, jobs,
    planId: "plan-1", key: "id:secret", http, timeoutMs: 10_000,
    filmDelivery: "inline", sleep: async () => {}, ceilings: {},
    references: [] }) as any;

  it("is collected by the same call, with one submit", async () => {
    const first = falQueue("image");
    const down = scripted((r) => (r.url.endsWith("/status")
      ? json(500, { detail: "down" }) : undefined),
    (r) => (r.method === "POST" ? first.http(r) as any : undefined));
    const a: any = await runFalOp(ctx(down.http, dirs("q")), op());
    expect(a.chargeUnknown).toBe(true);
    const again = falQueue("image");
    const b: any = await runFalOp(ctx(again.http, dirs("q")), op());
    expect(b.ok).toBe(true);
    expect(again.seen.filter((r) => r.method === "POST")).toHaveLength(0);
    // collected once: the next order of the same words is a new one
    const c: any = await runFalOp(ctx(again.http, dirs("q")), op());
    expect(c.ok).toBe(true);
    expect(again.seen.filter((r) => r.method === "POST")).toHaveLength(1);
  });
});
