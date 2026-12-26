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
    planId: "plan-1", work: "piece", key: "id:secret", http, timeoutMs: 10_000,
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
    // not stored yet (the run died): collected again, still no purchase
    const same: any = await runFalOp(ctx(again.http, dirs("q")), op());
    expect(same.ok).toBe(true);
    expect(again.seen.filter((r) => r.method === "POST")).toHaveLength(0);
    same.stored();
    // stored: the next order of the same words is a new one
    const c: any = await runFalOp(ctx(again.http, dirs("q")), op());
    expect(c.ok).toBe(true);
    expect(again.seen.filter((r) => r.method === "POST")).toHaveLength(1);
  });
});

describe("a queued call that cannot have been bought", () => {
  const op = () => planFalOp("nano_banana_3", "generate",
    { prompt: "a jar" }, { check: { notes: [], sections: [] } }) as any;
  const ctx = (http: unknown, jobs: string, more: object = {}) => ({
    client: CLIENT, jobs, planId: "plan-1",
    work: "piece", key: "id:secret", http,
    timeoutMs: 10_000, filmDelivery: "inline", sleep: async () => {},
    ceilings: {}, references: [], ...more }) as any;

  it.each([["a refused connection", Object.assign(new TypeError(
    "fetch failed"), { cause: { code: "ECONNREFUSED" } })],
  ["our own refusal", new Error("usage refused: no job folder")]])(
    "is not held after %s", async (_n, error) => {
      const jobs = dirs(`never-${_n.length}`);
      await runFalOp(ctx(async () => { throw error; }, jobs), op());
      const q = falQueue("image");
      const out: any = await runFalOp(ctx(q.http, jobs), op());
      expect(out.ok).toBe(true);
    });

  it("sends a job the provider failed once more, then holds", async () => {
    const jobs = dirs("errored");
    const first = falQueue("image");
    const bad = scripted((r) => (r.url.endsWith("/status")
      ? json(200, { status: "COMPLETED" }) : r.method === "GET"
        ? json(422, { detail: "bad input" }) : undefined),
    (r) => (r.method === "POST" ? first.http(r) as any : undefined));
    const a: any = await runFalOp(ctx(bad.http, jobs), op());
    expect(a.chargeUnknown).toBeUndefined();
    expect(bad.seen.filter((r) => r.method === "POST")).toHaveLength(2);
    const q = falQueue("image");
    expect((await runFalOp(ctx(q.http, jobs), op()) as any).ok).toBe(false);
    expect(q.seen.filter((r) => r.method === "POST")).toHaveLength(0);
  });

  it("says in progress to a second caller, and buys for a second take",
    async () => {
      const jobs = dirs("twice");
      const q = falQueue("image");
      let release = () => {};
      const slow = async (r: any) => {
        if (r.method === "POST") {
          await new Promise<void>((go) => { release = go; });
        }
        return q.http(r);
      };
      const one = runFalOp(ctx(slow, jobs), op());
      await new Promise((r) => setTimeout(r, 30));
      const two: any = await runFalOp(ctx(q.http, jobs), op());
      expect(two.message).toContain("in progress");
      const other: any = await runFalOp(ctx(q.http, jobs, { work: "take-2" }),
        op());
      expect(other.ok).toBe(true);
      release();
      expect((await one as any).ok).toBe(true);
    });
});

describe("a site film whose answer cannot be read", () => {
  const deps = (http: any, jobs: string) => ({ endpointId: "e", key: "k",
    http, jobs, sleep: async () => {}, maxWaitMs: 10 });
  it.each([["an unreadable body", () => ({ status: 200, headers: {},
    body: new TextEncoder().encode("<html>") })],
  ["a cancel that fails", (r: any) => (r.method === "POST"
    ? { status: 500, headers: {}, body: new Uint8Array() }
    : bytes({ status: "IN_QUEUE" }))]])("is kept after %s",
    async (name, answer: any) => {
      const jobs = dirs(`keep-${name.length}`);
      let posts = 0;
      const http = async (r: any) => (r.url.endsWith("/run")
        ? (posts++, bytes({ id: "j1" })) : answer(r));
      await filmSite(film, deps(http, jobs));
      const good = async (r: any) => (r.url.endsWith("/run")
        ? (posts++, bytes({ id: "j2" })) : filmed);
      expect((await filmSite(film, deps(good, jobs))).ok).toBe(true);
      expect(posts).toBe(1);
    });
  it("is never collected by another client", async () => {
    const jobs = dirs("clients");
    let posts = 0;
    const http = async (r: any) => (r.method === "POST"
      ? (posts++, bytes({ id: `j${posts}` })) : filmed);
    await filmSite(film, { ...deps(http, jobs), client: "C-0001" });
    await filmSite(film, { ...deps(http, jobs), client: "C-0002" });
    expect(posts).toBe(2);
  });
});
