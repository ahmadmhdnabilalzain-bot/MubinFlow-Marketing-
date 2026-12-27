// The cut-out against stand-ins: a scripted Python run, a scripted
// RunPod and in-memory files. No model is loaded and no job started.
import path from "node:path";
import os from "node:os";
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { cutOut } from "../src/matte";
import { matteAvailable, matteLocal } from "../src/matte-local";
import { chooseMatte } from "../src/matte-policy";
import { RUNPOD_PRICES } from "../src/matte-prices";
import { estimateRunpod, matteRunpod } from "../src/matte-runpod";
import type { RunpodDeps } from "../src/matte-runpod";
import type { Runner } from "../src/matte-types";
import { enc, json, scripted } from "./kit";

const still = { mode: "still", src: "in.jpg", outDir: "out" } as const;
const film = (frames: number) => ({ mode: "film", src: "in.mp4",
  outDir: "out", frames }) as const;
const ok = (o: object = {}) => JSON.stringify({ ok: true,
  model_sha256: "abc", ...o });
const runner = (code: number, stdout: string) => {
  const seen: string[][] = [];
  const run: Runner = async (_c, a) => {
    seen.push(a);
    return a.includes("-c") ? { code: 0, stdout: "", stderr: "" }
      : { code, stdout, stderr: "" };
  };
  return { run, seen };
};
const here = () => true;

describe("where a cut-out runs", () => {
  it("sends a still and a short film to the CPU, a long one away", () => {
    expect(chooseMatte(still).where).toBe("cpu");
    expect(chooseMatte(film(15)).where).toBe("cpu");
    const l = chooseMatte(film(300));
    expect(l.where).toBe("runpod");
    expect(l.reason).toContain("300 frames");
    expect(chooseMatte(film(40), { cpuSecondsPerFrame: 2 }).where)
      .toBe("cpu");
  });
});

describe("the CPU path", () => {
  it("says why it cannot run", async () => {
    const a: any = await matteAvailable({ exists: () => false });
    expect(a).toMatchObject({ ok: false, code: "unavailable" });
    expect(a.message).toContain("MARKETING_MATTE_MODEL");
    const r = runner(0, "");
    const b: any = await matteAvailable({ model: "m.onnx", exists: here,
      run: async () => ({ code: 1, stdout: "", stderr: "" }) });
    expect(b.message).toContain("onnxruntime");
    expect(r.seen).toHaveLength(0);
  });
  it("runs the script once for a still and reads its one line", async () => {
    const r = runner(0, `noise\n${ok({ width: 9, height: 9,
      seconds: 19.5 })}\n`);
    const d: any = await matteLocal(still, { model: "m.onnx",
      exists: here, run: r.run });
    const call = r.seen.find((a) => a.includes("still"))!;
    expect(call.slice(0, 2)).toEqual(["-I", expect.stringContaining(
      "scripts/matte/matte.py")]);
    expect(call).toEqual(expect.arrayContaining(["still", "in.jpg", "out",
      "--model", "m.onnx"]));
    expect(d).toMatchObject({ ok: true, where: "cpu", cost: 0,
      cut: "out/cut.png", alpha: "out/alpha.png", frames: 1,
      seconds: 19.5, modelSha256: "abc" });
  });
  it("passes film options and totals the frame times", async () => {
    const r = runner(0, ok({ frames: 2, dir: "out/cut", video: "o.mov",
      seconds_per_frame: [1.5, 2.5] }));
    const d: any = await matteLocal({ ...film(2), fps: 8, longSide: 960,
      encode: true }, { model: "m", exists: here, run: r.run });
    const call = r.seen.find((a) => a.includes("film"))!;
    expect(call).toEqual(expect.arrayContaining(["--fps", "8",
      "--long-side", "960", "--encode"]));
    expect(d).toMatchObject({ ok: true, frames: 2, seconds: 4,
      video: "o.mov", cut: "out/cut" });
  });
  it("reports a failure in the script's words", async () => {
    const r = runner(1, JSON.stringify({ ok: false, error: "bad hash" }));
    const d: any = await matteLocal(still, { model: "m", exists: here,
      run: r.run });
    expect(d).toMatchObject({ ok: false, code: "failed" });
    expect(d.message).toContain("bad hash");
  });
});

const KEY = "rp-key-1234";
function deps(h: ReturnType<typeof scripted>, more: Partial<RunpodDeps> =
  {}): RunpodDeps & { out: Map<string, Uint8Array> } {
  const out = new Map<string, Uint8Array>();
  return { http: h.http, key: KEY, endpointId: "ep1", out,
    secondsPerFrame: 0.5, sleep: async () => {},
    read: async () => enc("film"), write: async (p, b) => { out.set(p, b); },
    transfer: { share: async () => "https://x/in", slot: async () => (
      { put: "https://x/put", get: "https://x/get" }),
    fetch: async () => enc("mov") }, ...more };
}
const route = (status: string[], extra: object = {}) => {
  let n = 0;
  return scripted((r) => r.url.endsWith("/run")
    ? json(200, { id: "job1", status: "IN_QUEUE" }) : undefined,
  (r) => r.url.includes("/status/") ? json(200, { id: "job1",
    status: status[Math.min(n++, status.length - 1)],
    executionTime: 12_000, output: { ok: true, frames: 40,
      model_sha256: "abc" }, ...extra }) : undefined);
};

describe("the RunPod path, against a stand-in", () => {
  it("is priced from the page's rate and refuses without a measure",
    () => {
      expect(estimateRunpod(40, undefined)).toMatchObject(
        { ok: false, code: "refused" });
      // 40 frames x 0.5 s = 20 s at 750,000 / 3600 micros a second.
      expect(estimateRunpod(40, 0.5)).toEqual({ ok: true, estimate:
        Math.ceil(20 * 750_000 / 3600 - 1e-9) });
      expect(RUNPOD_PRICES.rows["serverless:gpu-24gb-second"]!.source)
        .toBe("https://www.runpod.io/pricing");
    });
  it("submits one job, polls, fetches the film and costs the seconds",
    async () => {
      const h = route(["IN_QUEUE", "IN_PROGRESS", "COMPLETED"]);
      const d = deps(h);
      const m: any = await matteRunpod(d, film(40));
      const run = h.seen[0]!;
      expect(run).toMatchObject({ method: "POST",
        url: "https://api.runpod.ai/v2/ep1/run" });
      expect(run.headers.authorization).toBe(`Bearer ${KEY}`);
      const b = JSON.parse(run.body!);
      expect(b.input).toEqual({ video_url: "https://x/in",
        result_put_url: "https://x/put" });
      expect(b.policy.executionTimeout).toBe(1_200_000);
      expect(h.seen.filter((r) => r.url.includes("/status/")))
        .toHaveLength(3);
      expect(JSON.stringify(h.seen).split(KEY)).toHaveLength(
        h.seen.length + 1);
      expect(m).toMatchObject({ ok: true, where: "runpod", frames: 40,
        seconds: 12, cost: Math.ceil(12 * 750_000 / 3600 - 1e-9),
        cut: "out/cut.mov" });
      expect(d.out.get("out/cut.mov")).toEqual(enc("mov"));
    });
  it("refuses a still, an unmeasured film and a refused key", async () => {
    const h = route(["COMPLETED"]);
    expect(await matteRunpod(deps(h), still)).toMatchObject(
      { ok: false, code: "refused" });
    expect(await matteRunpod(deps(h, { secondsPerFrame: 0 }), film(4)))
      .toMatchObject({ ok: false, code: "refused" });
    expect(h.seen).toHaveLength(0);
    const k = scripted(() => json(401, { error: "no" }));
    expect(await matteRunpod(deps(k), film(4))).toMatchObject(
      { ok: false, code: "not-connected" });
  });
  it("says when money may have been taken", async () => {
    const t: any = await matteRunpod(deps({ http: async () => {
      throw new Error("timed out"); }, seen: [] }), film(4));
    expect(t).toMatchObject({ ok: false, chargeUnknown: true });
    const h = route(["FAILED"]);
    // its own folder: the lost send above stays held in the first one
    const own = fs.mkdtempSync(path.join(os.tmpdir(), "matte-"));
    const f: any = await matteRunpod(deps(h, { jobs: own }), film(4));
    expect(f).toMatchObject({ ok: false, message:
      "runpod: the job ended FAILED", charged: 2500 });
  });
  it("cancels a job that does not finish in time", async () => {
    const h = route(["IN_PROGRESS"]);
    const d = deps(h, { maxWaitMs: 5000 });
    const m: any = await matteRunpod(d, film(4));
    expect(m).toMatchObject({ ok: false, chargeUnknown: true });
    expect(h.seen.some((r) => r.url.endsWith("/cancel/job1"))).toBe(true);
  });
});

describe("the one door", () => {
  const local = { model: "m", exists: here, run: runner(0, ok({
    frames: 1, seconds: 1 })).run };
  it("keeps a still on the CPU and says why", async () => {
    const d: any = await cutOut({ client: "c", local }, still);
    expect(d).toMatchObject({ ok: true, where: "cpu" });
    expect(d.why).toContain("still");
  });
  it("asks the host before a client's film leaves for RunPod",
    async () => {
      const h = route(["COMPLETED"]);
      const none: any = await cutOut({ client: "c", local }, film(300));
      expect(none).toMatchObject({ ok: false, code: "unavailable" });
      const d = deps(h);
      const no: any = await cutOut({ client: "c", local, runpod: d,
        mayLeave: async () => false }, film(300));
      expect(no).toMatchObject({ ok: false, code: "refused" });
      expect(h.seen).toHaveLength(0);
      const yes: any = await cutOut({ client: "c", local, runpod: d,
        mayLeave: async () => true }, film(300));
      expect(yes).toMatchObject({ ok: true, where: "runpod" });
      expect(JSON.parse(h.seen[0]!.body!).input.long_side).toBe(1920);
    });
});

// kept by the source and its size, not by any words
describe("the RunPod path, two runs at once", () => {
  it("sends one job; the other is told it is under way", async () => {
    const h = route(["COMPLETED"]);
    const both: any[] = await Promise.all([matteRunpod(deps(h), film(4)),
      matteRunpod(deps(h), film(4))]);
    expect(h.seen.filter((r) => r.url.endsWith("/run"))).toHaveLength(1);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
  });
});
