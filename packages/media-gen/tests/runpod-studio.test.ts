// The RunPod studio adapter against a scripted stand-in. No live call.
import { describe, expect, it } from "vitest";
import type { HttpResponse } from "../src/types";
import { priceOf } from "../src/prices";
import { RUNPOD_STUDIO_PRICES as T } from "../src/prices-runpod-studio";
import { runpodStudio, studioInput } from "../src/runpod-studio";
import { readCeilings } from "../src/ceilings";
import { adapterFor } from "../src/prepare";
import {
  b64, CLIENT, json, PNG, request, rig, scripted, sheet,
} from "./kit";

const EP = "ep_test_0001";
const R: any = request("image", { requestSheet: "x", provider: "runpod",
  model: "z-image-turbo",
  asked: { width: 1024, height: 1024, format: "png" } });
const S: any = { sheet: 1, kind: "image", prompt: "a loaf on oak" };
const ENV: any = { delivery: "inline",
  ceilings: { runpodStudioSecondsPerImage: 6 } };
const done = (o: object = {}) => json(200, { id: "job-1",
  status: "COMPLETED", executionTime: 5000, output: { ok: true,
    kind: "image", format: "png", data_b64: b64(PNG),
    model: "Tongyi-MAI/Z-Image-Turbo", licence: "apache-2.0", seed: 7 },
  ...o });
const stage = (...st: HttpResponse[]) => {
  let n = 0;
  return scripted((r) => r.url.endsWith("/run") ? json(200,
    { id: "job-1", status: "IN_QUEUE" }) : undefined,
  (r) => r.url.includes("/status/")
    ? st[Math.min(n++, st.length - 1)] : undefined);
};
const ctx = (http: any, over: object = {}): any => ({ client: CLIENT,
  key: "k-test-0001", http, timeoutMs: 60_000, sleep: async () => {},
  filmDelivery: "inline", ceilings: { runpodStudioSecondsPerImage: 6 },
  runpodStudioEndpoint: EP, references: [], ...over });

describe("the studio price", () => {
  it("prices a GPU second from the dated row", () => {
    expect(priceOf(T, "serverless:gpu-24gb-pro-second", 6))
      .toBe(Math.ceil(1_340_000 / 3600 * 6 - 1e-9));
    expect(T.readAt).toBe("2026-12-14");
  });
});

describe("a studio picture: before the call", () => {
  it("is found by provider and model", () => {
    expect(adapterFor(R)).toBe(runpodStudio);
    expect(adapterFor({ ...R, model: "other" })).toBe("none");
  });
  it("estimates only from a measured seconds per picture", () => {
    const e: any = runpodStudio.estimate(R, S, 0, ENV);
    expect(e).toEqual({ ok: true, estimate: 2234 });
    const no: any = runpodStudio.estimate(R, S, 0,
      { delivery: "inline", ceilings: {} });
    expect(no.ok).toBe(false);
    expect(no.message).toContain("measured GPU seconds");
  });
  it("refuses sizes and formats the worker does not make", () => {
    const bad = (asked: object) => studioInput(
      { ...R, asked } as any, S, 1) as any;
    expect(bad({ width: 100, height: 1024, format: "png" }).ok)
      .toBe(false);
    expect(bad({ width: 4096, height: 1024, format: "png" }).ok)
      .toBe(false);
    expect(bad({ width: 1024, height: 1024, format: "mp4" }).ok)
      .toBe(false);
    expect(bad({ format: "png" }).ok).toBe(false);
  });
  it("reads the ceiling as a positive number", () => {
    expect(readCeilings({ runpodStudioSecondsPerImage: 6 }).ok).toBe(true);
    expect(readCeilings({ runpodStudioSecondsPerImage: 0 }).ok)
      .toBe(false);
  });
});

describe("a studio picture: the call", () => {
  it("submits once, polls, and costs by execution seconds", async () => {
    const s = stage(json(200, { id: "job-1", status: "IN_QUEUE" }),
      json(200, { id: "job-1", status: "IN_PROGRESS" }), done());
    const g: any = await runpodStudio.generate(ctx(s.http), R,
      { ...S, seed: 7 });
    const runs = s.seen.filter((x) => x.url.endsWith("/run"));
    expect(runs).toHaveLength(1);
    expect(runs[0]!.url).toBe(`https://api.runpod.ai/v2/${EP}/run`);
    expect(runs[0]!.headers.authorization).toBe("Bearer k-test-0001");
    const body = JSON.parse(runs[0]!.body!);
    expect(body.input).toEqual({ kind: "image", prompt: "a loaf on oak",
      width: 1024, height: 1024, seed: 7 });
    expect(JSON.stringify(body)).not.toContain("k-test-0001");
    expect(g.made).toMatchObject({ extension: "png", model:
      "z-image-turbo", costBasis: "usage", licence: "apache-2.0",
    seed: 7, providerRequestId: "job-1",
    cost: priceOf(T, "serverless:gpu-24gb-pro-second", 5) });
  });
  it("reads the endpoint from the environment if the host sets none",
    async () => {
      process.env.RUNPOD_STUDIO_ENDPOINT_ID = "ep_from_env";
      try {
        const s = stage(done());
        await runpodStudio.generate(ctx(s.http,
          { runpodStudioEndpoint: undefined }), R, S);
        expect(s.seen[0]!.url).toContain("/ep_from_env/run");
      } finally { delete process.env.RUNPOD_STUDIO_ENDPOINT_ID; }
    });
  it("refuses with no endpoint, and never calls out", async () => {
    const s = stage(done());
    const g: any = await runpodStudio.generate(ctx(s.http,
      { runpodStudioEndpoint: undefined }), R, S);
    expect(g.ok).toBe(false);
    expect(g.message).toContain("no endpoint");
    expect(s.seen).toHaveLength(0);
  });
  it("charges a failed job by its execution time", async () => {
    const s = stage(json(200, { id: "job-1", status: "FAILED",
      executionTime: 3000, output: { error: "RuntimeError: no gpu" } }));
    const g: any = await runpodStudio.generate(ctx(s.http), R, S);
    expect(g.ok).toBe(false);
    expect(g.message).toContain("no gpu");
    expect(g.charged).toEqual({ cost: priceOf(T,
      "serverless:gpu-24gb-pro-second", 3), costBasis: "usage" });
  });
  it("says the key was not accepted, without the key", async () => {
    const s = scripted(() => json(401, { error: "bad key" }));
    const g: any = await runpodStudio.generate(ctx(s.http), R, S);
    expect(g.code).toBe("not-connected");
    expect(JSON.stringify(g)).not.toContain("k-test-0001");
  });
  it("does not repeat a submit that got no answer", async () => {
    const s = scripted(() => { throw new Error("socket closed"); });
    const g: any = await runpodStudio.generate(ctx(s.http), R, S);
    expect(g.chargeUnknown).toBe(true);
    expect(s.seen).toHaveLength(1);
  });
  it("cancels and reports an unknown charge when it never ends",
    async () => {
      const s = stage(json(200, { id: "job-1", status: "IN_QUEUE" }));
      const g: any = await runpodStudio.generate(ctx(s.http,
        { timeoutMs: 4000 }), R, S);
      expect(g.chargeUnknown).toBe(true);
      expect(s.seen.some((x) => x.url.endsWith("/cancel/job-1")))
        .toBe(true);
    });
});

describe("a studio picture through the router", () => {
  it("stores the file and a record with licence and seed", async () => {
    const s = stage(done());
    const r = await rig({ http: s.http, runpodStudioEndpoint: EP,
      ceilings: { runpodStudioSecondsPerImage: 6 } });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    const req = request("image", { requestSheet: ref,
      provider: "runpod", model: "z-image-turbo" } as any);
    const out: any = await r.media.generate(CLIENT, req);
    expect(out.ok, out.message).toBe(true);
    expect(out.costBasis).toBe("usage");
    const rec: any = JSON.parse(new TextDecoder().decode(
      (await r.files.read(CLIENT, out.provenance) as any).bytes));
    expect(rec).toMatchObject({ provider: "runpod", licence:
      "apache-2.0", seed: 7, made: true });
    expect(JSON.stringify(rec)).not.toContain(r.key.runpod);
  });
});
