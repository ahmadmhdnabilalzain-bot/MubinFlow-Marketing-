// The Higgsfield tool adapters against a scripted provider. No live
// call, no key, no paid generation.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { HF_ADAPTER_CONNECTOR_NAMES } from "../src/hf-tool-index";
import {
  estimateHfTool, GENJUTSU_MOTION, GENJUTSU_RESTYLE, GENJUTSU_SWAP,
  HF_CONNECTOR_ONLY, HF_TOOLS, isConnectorOnly, listRestylePresets,
  runHfTool,
} from "../src";
import type { CallContext } from "../src";
import { json, MP4, scripted } from "./kit";

const API = "https://api.higgsfield.ai";
const CDN = "https://cdn.example.com/out";
const VID = "https://cdn.example.com/in/a.mp4";
const IMG = "https://cdn.example.com/in/a.png";
const ID = "c2143317-f28d-4c3c-a0b8-39bd547e08a7";

const ctx = (http: CallContext["http"]): CallContext => ({
  client: "demo-bakery", key: "stand-in-key-0001", http, timeoutMs: 20000,
  filmDelivery: "uri", sleep: async () => {}, references: [],
  ceilings: {} as CallContext["ceilings"] });

function provider(usd: string, done: object = { video: { url: CDN } }) {
  return scripted(
    (q) => q.url.startsWith(`${API}/estimate/`) ? json(200, { usd })
      : undefined,
    (q) => q.method === "POST" && q.url.startsWith(`${API}/higgsfield/`)
      ? json(200, { status: "queued", request_id: "r-1",
        status_url: `${API}/requests/r-1/status`,
        cancel_url: `${API}/requests/r-1/cancel` }) : undefined,
    (q) => q.url.endsWith("/status") ? json(200, { status: "completed",
      request_id: "r-1", ...done }) : undefined,
    (q) => q.url === CDN ? { status: 200, headers: {}, body: MP4 }
      : undefined);
}
const ok = { video_url: VID, image_urls: [IMG] };

describe("Genjutsu tool adapters", () => {
  it("quotes before it submits, once, with an idempotency key", async () => {
    const p = provider("1.25");
    const r = await runHfTool(ctx(p.http), GENJUTSU_MOTION, ok, 2_000_000);
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.made.cost).toBe(1_250_000);
      expect(r.made.costBasis).toBe("quote"); }
    const posts = p.seen.filter((q) => q.method === "POST");
    expect(posts[0]?.url).toBe(`${API}/estimate/${GENJUTSU_MOTION.id}`);
    expect(posts).toHaveLength(2);
    expect(posts[1]?.headers?.["idempotency-key"]).toBeTruthy();
    expect(posts[1]?.headers?.["hf-expires-after"]).toBe("3600");
    expect(JSON.parse(String(posts[1]?.body)).resolution).toBe("720p");
  });

  it("refuses over the allowance and sends nothing paid", async () => {
    const p = provider("3.00");
    const r = await runHfTool(ctx(p.http), GENJUTSU_SWAP, ok, 1_000_000);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/allowance is 1000000/);
    expect(p.seen.some((q) => q.method === "POST"
      && q.url.startsWith(`${API}/higgsfield/`)))
      .toBe(false);
  });

  it("refuses bad input in plain words, before any call", async () => {
    const p = provider("1");
    for (const bad of [{ ...ok, video_url: "http://x.test/a.mp4" },
      { ...ok, image_urls: [] }, { ...ok, resolution: "4k" },
      { ...ok, extra: 1 }]) {
      const r = await runHfTool(ctx(p.http), GENJUTSU_MOTION, bad, 9e6);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.message).toMatch(/nothing was sent/);
    }
    expect(p.seen).toHaveLength(0);
  });

  it("restyle needs a style id and takes up to five pictures", async () => {
    const p = provider("2");
    const body = { video_url: VID, preset_id: ID };
    expect((await estimateHfTool(ctx(p.http), GENJUTSU_RESTYLE, body))
      .ok).toBe(true);
    for (const bad of [{ video_url: VID }, { ...body, preset_id: "x" },
      { ...body, image_urls: Array(6).fill(IMG) }]) {
      expect((await estimateHfTool(ctx(p.http), GENJUTSU_RESTYLE, bad))
        .ok).toBe(false);
    }
    const sent = JSON.parse(String(p.seen[0]?.body));
    expect(sent.image_urls).toEqual([]);
  });

  it("refuses without an allowance and without a quote", async () => {
    const p = provider("1");
    expect((await runHfTool(ctx(p.http), GENJUTSU_MOTION, ok, 0)).ok)
      .toBe(false);
    const dead = scripted(() => json(500, { error: "down" }));
    const r = await runHfTool(ctx(dead.http), GENJUTSU_MOTION, ok, 9e6);
    expect(r.ok).toBe(false);
    expect(dead.seen.every((q) => q.url.includes("/estimate/"))).toBe(true);
  });

  it("lists styles with a read, never a key in the answer", async () => {
    const p = scripted((q) => q.url.endsWith("/presets") ? json(200, {
      items: [{ id: ID, name: "Cel", preview_url: "x" }, { id: 3 }] })
      : undefined);
    const r = await listRestylePresets(ctx(p.http));
    expect(r).toEqual({ ok: true, presets: [{ id: ID, name: "Cel" }] });
  });
});

describe("the tool index", () => {
  it("names each adapter and each connector-only tool with a date", () => {
    expect(Object.keys(HF_TOOLS)).toHaveLength(3);
    for (const t of Object.values(HF_TOOLS)) expect(t.readAt)
      .toBe("2026-12-11");
    expect(HF_CONNECTOR_ONLY.every((t) => /^2026-12-1\d$/.test(t.readAt)))
      .toBe(true);
    expect(isConnectorOnly("topaz_video")).toBe(true);
    expect(isConnectorOnly("higgsfield/genjutsu/restyle/v1.0"))
      .toBe(false);
    const ids = HF_CONNECTOR_ONLY.map((t) => t.name);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

// 4dh: every tool the study lists is in the index, as an adapter or as
// connector only. Names are the backticked ones in the study's section
// on editing and finishing tools; not tools: a wildcard, the generic
// generation call, and a model.
const NOT_TOOLS = new Set(["editing_room_*", "generate_video",
  "nano_banana_2_relight"]);
const listed = (md: string) => {
  const a = md.indexOf("## Editing and finishing tools");
  const b = md.indexOf("## Quality against what we build");
  return [...new Set([...md.slice(a, b).matchAll(/`([a-z][a-z0-9_*]*)`/g)]
    .map((m) => m[1] as string))].filter((n) => !NOT_TOOLS.has(n));
};
const covered = (n: string) => n in HF_ADAPTER_CONNECTOR_NAMES
  || isConnectorOnly(n);
const STUDY = join(__dirname, "../../../docs/benchmarks/higgsfield-tools.md");

describe("the index covers every Higgsfield tool listed (4dh)", () => {
  it("names each tool of the study", () => {
    const names = listed(readFileSync(STUDY, "utf8"));
    expect(names.length).toBeGreaterThan(15);
    expect(names.filter((n) => !covered(n))).toEqual([]);
  });
  it("finds a tool the index lacks", () => {
    const md = "## Editing and finishing tools\n`brand_new_tool` `reframe`\n"
      + "## Quality against what we build";
    expect(listed(md).filter((n) => !covered(n))).toEqual(["brand_new_tool"]);
  });
  it("maps each adapter's connector name to a real adapter", () => {
    for (const a of Object.values(HF_ADAPTER_CONNECTOR_NAMES))
      expect(Object.keys(HF_TOOLS)).toContain(a);
  });
});
