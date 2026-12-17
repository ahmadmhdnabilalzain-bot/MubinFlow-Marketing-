// The bench: plan and cost first, a ceiling, blind names, a key apart.
import { describe, expect, it } from "vitest";
import {
  outsideRepo, planBench, planTotal, runBench, type BenchJob,
} from "../src/hf-bench";
import { judgePage, keyFile } from "../src/hf-bench-page";
import { createFirstShot } from "../src/first-shot";
import { json, MP4, PNG, scripted } from "./kit";

const API = "https://api.higgsfield.ai";
const jobs: BenchJob[] = [
  { id: "jar", kind: "image", prompt: "a jar", width: 1024, height: 1024 },
  { id: "push", kind: "video", prompt: "push in", width: 720,
    height: 1280, seconds: 5 }];
const MODELS = ["ideogram/v4.0", "alibaba/wan-3.0/text-to-video"];

describe("the plan", () => {
  it("prices what it can, and says what it cannot", () => {
    const p = planBench([jobs[0]!], MODELS, {});
    expect(p[0]).toMatchObject({ basis: "estimate", micros: 30_000 });
    expect(p[1]).toMatchObject({ basis: "refused" });
    const q = planBench(jobs, ["alibaba/wan-3.0/text-to-video"],
      { higgsfieldFromMultiple: 3 });
    expect(q[1]).toMatchObject({ basis: "estimate" });
    expect(planTotal(q)).toBe(q[1]!.micros);
  });
  it("keeps the files out of the repository", () => {
    expect(outsideRepo("/work/repo", "/work/repo/out")).toBe(false);
    expect(outsideRepo("/work/repo", "/work/out")).toBe(true);
  });
});

function provider(png: boolean) {
  let reads = 0;
  return scripted(
    (q) => q.url.includes("/estimate/") ? json(200, { usd: "0.03" })
      : undefined,
    (q) => q.method === "POST" && q.url.startsWith(`${API}/`)
      && !q.url.includes("/requests/") ? json(200, { status: "queued",
        request_id: `r-${reads++}`, status_url: `${API}/requests/r/status`,
        cancel_url: `${API}/requests/r/cancel` }) : undefined,
    (q) => q.url.endsWith("/status") ? json(200, { status: "completed",
      images: [{ url: "https://cdn.example.com/a" }] }) : undefined,
    (q) => q.url.startsWith("https://cdn.example.com/")
      ? { status: 200, headers: {}, body: png ? PNG : MP4 } : undefined);
}

// A host with the owner'"'"'s go-ahead, for this test only (4fj, 4bt).
const GO = { gateOpen: () => true, brief: () => "brief-1" };

describe("a run", () => {
  it("makes each once under blind names and keeps the key apart",
    async () => {
      const s = provider(true);
      const saved: string[] = [];
      const env = { firstShot: createFirstShot(GO), key: "id:secret",
        http: s.http, ceilings: {},
        sleep: async () => {}, timeoutMs: 600_000 };
      const r = await runBench([jobs[0]!], ["ideogram/v4.0"], env,
        1_000_000, async (t, e) => { saved.push(`${t}.${e}`); });
      expect(r.made).toHaveLength(1);
      expect(saved[0]).toMatch(/^[0-9a-f]{12}\.png$/);
      expect(saved[0]).not.toContain("ideogram");
      const page = judgePage(r.made, [jobs[0]!], () => 0.5);
      expect(page).not.toContain("ideogram");
      expect(page).not.toContain("0.03");
      expect(keyFile(r.made, r.spent)).toContain("ideogram/v4.0");
    });
  it("stops before a call that would pass the ceiling", async () => {
    const s = provider(true);
    const env = { firstShot: createFirstShot(GO), key: "id:secret",
        http: s.http, ceilings: {},
      sleep: async () => {}, timeoutMs: 600_000 };
    const r = await runBench([jobs[0]!], ["ideogram/v4.0"], env, 1_000,
      async () => {});
    expect(r.made).toHaveLength(0);
    expect(r.stopped[0]).toContain("ceiling");
    expect(s.seen).toHaveLength(0);
  });
});
