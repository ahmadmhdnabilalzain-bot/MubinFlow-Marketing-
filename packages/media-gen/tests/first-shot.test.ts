// The gate before every paid call (LEDGER 4eb): each refusal, a ticket
// that lets one call through, a call with no ticket that reaches no
// provider, and a scan that no adapter is called around the gate.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ShotSpec } from "../../marketing/src/marketing";
import { createFirstShot, elevenTools } from "../src";
import { addDraft } from "../src/lock-registry";
import {
  CLIENT, imageAnswer, request, rig, scripted, sheet,
} from "./kit";

const ALL = ["brief", "colours", "words", "sizes", "rights"] as const;
const spec = (o: Partial<ShotSpec> = {}): ShotSpec => ({ piece: "p1",
  asset: "still-one", agent: "generation-specialist", service: "logo",
  kind: "picture", provider: "google", model: "gemini-nano-banana-2.1",
  prompt: "A loaf on a wooden table, warm side light", size: "1080x1080",
  references: [], confirmed: [...ALL], ...o });
const said = (a: any) => (a.missing ?? []).join(" | ");

describe("the gate: every refusal names what is missing", () => {
  it("passes a complete, confirmed, free-checked spec", async () => {
    const g = createFirstShot();
    expect(await g.admit(CLIENT, spec())).toMatchObject({ ok: true });
    expect(g.open()).toBe(1);
  });
  it("refuses an unconfirmed need and a missing size", async () => {
    const a: any = await createFirstShot().admit(CLIENT, spec({
      confirmed: ["brief"], size: "" }));
    expect(a.ok).toBe(false);
    expect(said(a)).toMatch(/colours confirmed/);
    expect(said(a)).toMatch(/rights confirmed/);
    expect(said(a)).toMatch(/size or length/);
    expect(a.message).toMatch(/nothing was sent/);
  });
  it("refuses a prompt that asks for words on screen", async () => {
    const a: any = await createFirstShot().admit(CLIENT, spec({
      prompt: "A loaf with subtitles along the bottom" }));
    expect(said(a)).toMatch(/words on screen/);
  });
  it("refuses cheap rows and a 4K size without the written ask",
    async () => {
      const g = createFirstShot();
      expect(said(await g.admit(CLIENT, spec({ model: "x-flash" }))))
        .toMatch(/not used for client work/);
      expect(said(await g.admit(CLIENT, spec({ size: "4K" }))))
        .toMatch(/4K needs/);
      const ok = createFirstShot({ written4k: () => true });
      expect((await ok.admit(CLIENT, spec({ size: "4K" }))).ok).toBe(true);
    });
  it("refuses a rule break from the rule table", async () => {
    const g = createFirstShot({ rules: () => ({ model: "seedance_2_5",
      mode: "t2v", media: { images: 2 } }) });
    expect(said(await g.admit(CLIENT, spec({ kind: "film-from-words" }))))
      .toMatch(/images-count/);
  });
  it("refuses a film that uses an unlocked asset", async () => {
    const d: any = addDraft([], "flask", "product", "plain");
    const shots = [{ id: "s1", products: ["flask"] } as never];
    const g = createFirstShot({ locks: () => ({ registry: d.registry,
      shots }) });
    expect(said(await g.admit(CLIENT, spec()))).toMatch(/draft|unlocked/);
    const none = createFirstShot({ locks: () => ({ registry: [],
      shots }) });
    expect(said(await none.admit(CLIENT, spec())))
      .toMatch(/not in the registry/);
  });
  it("refuses a route that is not the best one (4db)", async () => {
    const g = createFirstShot({ best: () => ({ provider: "openai",
      model: "gpt-image-2.6-sunburst" }) });
    expect(said(await g.admit(CLIENT, spec()))).toMatch(/best route/);
  });
});

describe("the gate: no ticket, no paid call", () => {
  const base = async (gate = createFirstShot()) => {
    const s = scripted(() => imageAnswer());
    const r = await rig({ firstShot: gate, http: s.http,
      mayLeave: async () => true });
    const ref = await sheet(r, { kind: "image",
      prompt: "A loaf on a wooden table" });
    const ask = request("image", { requestSheet: ref, piece: "p1",
      stepId: "still-one" } as never);
    return { r, s, ask };
  };
  it("refuses a generate with no ticket and sends nothing", async () => {
    const { r, s, ask } = await base();
    const out: any = await r.media.generate(CLIENT, ask);
    expect(out.ok).toBe(false);
    expect(out.message).toMatch(/no confirmed ticket/);
    expect(s.seen).toHaveLength(0);
  });
  it("lets one call through a ticket, and a second is refused",
    async () => {
      const gate = createFirstShot();
      const { r, s, ask } = await base(gate);
      expect((await gate.admit(CLIENT, spec())).ok).toBe(true);
      const one: any = await r.media.generate(CLIENT, ask);
      expect(one.ok).toBe(true);
      const calls = s.seen.length;
      const two: any = await r.media.generate(CLIENT, ask);
      expect(two.ok).toBe(false);
      expect(s.seen).toHaveLength(calls);
    });
  it("refuses a routed tool with no ticket before a key opens",
    async () => {
      const s = scripted();
      const r = await rig({ firstShot: createFirstShot(), http: s.http,
        mayLeave: async () => true });
      const out: any = await elevenTools(r.opts).speak(CLIENT,
        { text: "Hello there, a short line", model: "eleven_v4",
          voiceId: "abcdefgh1234", language: "en",
          format: "mp3_44100_128" } as never);
      expect(out.ok).toBe(false);
      expect(out.message).toMatch(/no confirmed ticket/);
      expect(s.seen).toHaveLength(0);
    });
});

describe("no adapter is reached around the gate", () => {
  const src = join(import.meta.dirname, "../src");
  const files = readdirSync(src).filter((f) => f.endsWith(".ts"))
    .map((f) => [f, readFileSync(join(src, f), "utf8")] as const);
  it("calls an adapter's generate only where a ticket is taken", () => {
    const callers = files.filter(([, t]) =>
      /\b(adapter|higgsfield)\.generate\(/.test(t)).map(([f]) => f);
    expect(callers.sort()).toEqual(["hf-bench.ts", "index.ts"]);
    for (const f of callers) {
      expect(files.find(([n]) => n === f)![1]).toMatch(/firstShot\.consume/);
    }
  });
  it("opens a routed tool's key only through the guard that takes one",
    () => {
      const guard = files.find(([f]) => f === "route-guard.ts")![1];
      expect(guard).toMatch(/firstShot\.consume/);
      const free = files.filter(([, t]) => /free: true/.test(t))
        .map(([f]) => f);
      expect(free).toEqual(["route-eleven.ts"]);
    });
  it("reads speech to text only through a ticket", () => {
    const stt = files.find(([f]) => f === "stt-run.ts")![1];
    expect(stt.match(/firstShot\.consume/g)).toHaveLength(2);
  });
});
