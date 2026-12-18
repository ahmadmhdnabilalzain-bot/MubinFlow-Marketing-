// The mask role, the host's ceilings, the ElevenLabs tools and the
// cut-out through the router's checks. Stand-ins only: no live call.
import { describe, expect, it } from "vitest";
import { elevenTools, matteTools, readCeilings } from "../src";
import { readReferences } from "../src/refs";
import {
  audio, b64, CLIENT, enc, json, MP3, PNG, request, rig, scripted, sheet,
} from "./kit";

const png = (w: number, h: number, colour = 6) => {
  const b = new Uint8Array(33);
  b.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
  new DataView(b.buffer).setUint32(16, w);
  new DataView(b.buffer).setUint32(20, h);
  b[24] = 8; b[25] = colour;
  return b;
};
const ask = (ref: string, o: object = {}) => request("image", {
  requestSheet: ref, provider: "google", model: "gemini-nano-banana-3",
  ...o });
const CEIL = {};
const edited = () => json(200, { id: "i1", status: "completed",
  model: "gemini-nano-banana-3", steps: [{ type: "model_output",
    content: [{ type: "image", mime_type: "image/png",
      data: b64(PNG) }] }],
  usage: { total_input_tokens: 10, total_output_tokens: 1120,
    output_tokens_by_modality: [{ modality: "image", tokens: 1120 }] } });
const put = async (r: any, bytes: Uint8Array, ext = "png") =>
  (await r.files.put(CLIENT, { purpose: "logo", bytes, extension: ext }))
    .ref as string;

describe("the mask role on a sheet", () => {
  it("sends the mask as the edit's mask, beside the picture", async () => {
    const s = scripted(() => edited());
    const r = await rig({ http: s.http, mayLeave: async () => true,
      ceilings: CEIL });
    const a = await put(r, png(64, 64)), m = await put(r, png(64, 64));
    const ref = await sheet(r, { kind: "image", prompt: "a loaf",
      references: [{ file: a, role: "subject" },
        { file: m, role: "mask" }] });
    const e: any = await r.media.estimate(CLIENT, ask(ref));
    expect(e.ok).toBe(true);
    const g: any = await r.media.generate(CLIENT, ask(ref));
    expect(g.ok).toBe(true);
    const sent = JSON.parse(s.seen[0]!.body ?? "{}");
    const tags = sent.input.filter((x: any) => x.annotations)
      .map((x: any) => x.annotations[0].reference_type);
    expect(tags).toEqual(["base_image", "mask"]);
  });
  it("refuses a mask that is not a png, or twice, or alone", async () => {
    const r = await rig({ mayLeave: async () => true, ceilings: CEIL });
    const a = await put(r, png(8, 8));
    const j = await put(r, new Uint8Array([255, 216, 255, 0]), "jpg");
    const one = await sheet(r, { kind: "image", prompt: "x", references: [
      { file: a }, { file: j, role: "mask" }] });
    const g1: any = await r.media.generate(CLIENT, ask(one));
    expect(g1.message).toContain("a mask is a png");
    const two = await sheet(r, { kind: "image", prompt: "x", references: [
      { file: a }, { file: a, role: "mask" }, { file: a, role: "mask" }] });
    expect((await r.media.estimate(CLIENT, ask(two)) as any).message)
      .toContain("one mask at most");
    const alone = await sheet(r, { kind: "image", prompt: "x",
      references: [{ file: a, role: "mask" }] });
    expect((await r.media.estimate(CLIENT, ask(alone)) as any).message)
      .toContain("lists the picture too");
  });
  it("refuses a mask for a film: only a Nano Banana 3 edit takes one",
    async () => {
      const s = scripted();
      const r = await rig({ http: s.http, mayLeave: async () => true });
      const a = await put(r, png(8, 8));
      const ref = await sheet(r, { kind: "video", prompt: "x",
        references: [{ file: a }, { file: a, role: "mask" }] });
      const e: any = await r.media.estimate(CLIENT, request("video",
        { requestSheet: ref }));
      expect(e).toMatchObject({ ok: false, code: "invalid-input" });
      expect(e.message).toContain("only by a Nano Banana 3 picture edit");
      expect(s.seen).toHaveLength(0);
    });
  it("keeps the role only for a mask when it reads the files", async () => {
    const r = await rig();
    const a = await put(r, png(8, 8));
    const out: any = await readReferences(r.files, CLIENT, { sheet: 1,
      kind: "image", prompt: "x", references: [{ file: a, role: "subject" },
        { file: a, role: "mask" }] } as any);
    expect(out.references.map((x: any) => x.role)).toEqual(
      [undefined, "mask"]);
  });
});

describe("the host's ceilings", () => {
  it("takes positive numbers and refuses the rest in words", () => {
    expect(readCeilings({ runpodMatteSecondsPerFrame: 1.5 }))
      .toMatchObject({ ok: true,
        ceilings: { runpodMatteSecondsPerFrame: 1.5 } });
    for (const bad of [{ runpodMatteSecondsPerFrame: 0 },
      { runpodMatteSecondsPerFrame: -1 }, { openaiImageInputTokens: 2000 },
      { other: 1 }]) {
      expect(readCeilings(bad)).toMatchObject({ ok: false,
        code: "invalid-input" });
    }
  });
});

const fmt = { format: "mp3_44100_128", codec: "mp3", rate: 44100,
  extension: "mp3", mime: "audio/mpeg" };
const speech = { voiceId: "voice-abc12345", model: "eleven_v4",
  language: "ar", format: fmt, text: "مرحبا ".repeat(20) };

describe("ElevenLabs tools through the router's checks", () => {
  it("speaks long text once leave, key and estimate pass", async () => {
    const s = scripted(() => audio(MP3));
    const r = await rig({ http: s.http, mayLeave: async () => true });
    const t = elevenTools(r.opts);
    const g: any = await t.speak(CLIENT, { ...speech,
      text: "A sentence. ".repeat(900), maxChars: 5000,
      settings: { stability: 0.5 } });
    expect(g.ok).toBe(true);
    expect(s.seen.length).toBeGreaterThan(1);
    expect(s.seen[0]!.headers["xi-api-key"]).toBe(r.key.elevenlabs);
    expect(g.actualCost).toBeGreaterThan(0);
    expect(g.costBasis).toBe("by table");
  });
  it("sends nothing when the client's material may not leave",
    async () => {
      const s = scripted(() => audio(MP3));
      const r = await rig({ http: s.http });
      const g: any = await elevenTools(r.opts).speak(CLIENT, speech);
      expect(g).toMatchObject({ ok: false, code: "invalid-input" });
      expect(g.message).toContain("does not let material leave");
      expect(s.seen).toHaveLength(0);
    });
  it("holds the call to the caller's cap before it is sent", async () => {
    const s = scripted(() => audio(MP3));
    const r = await rig({ http: s.http, mayLeave: async () => true });
    const g: any = await elevenTools(r.opts).speak(CLIENT, speech, 10);
    expect(g.message).toContain("over the cap of 10");
    expect(s.seen).toHaveLength(0);
  });
  it("refuses an old price table and a missing key", async () => {
    const old = await rig({ mayLeave: async () => true,
      maxPriceAgeDays: -1000 });
    const a: any = await elevenTools(old.opts).speak(CLIENT, speech);
    expect(a.message).toContain("price table was read on");
    const nokey = await rig({ mayLeave: async () => true },
      { elevenlabs: false });
    const b: any = await elevenTools(nokey.opts).speak(CLIENT, speech);
    expect(b).toMatchObject({ ok: false, code: "not-connected" });
  });
  it("makes a dictionary and isolates a recording", async () => {
    const s = scripted((q) => q.url.endsWith("add-from-rules") ? json(200,
      { id: "d1", version_id: "v1", version_rules_num: 1 })
      : audio(MP3));
    const r = await rig({ http: s.http, mayLeave: async () => true });
    const t = elevenTools(r.opts);
    const d: any = await t.pronounce(CLIENT, { name: "brand",
      rules: [{ from: "Mubin", alias: "moo-been" }] as any });
    expect(d).toMatchObject({ ok: true,
      dictionary: { id: "d1", versionId: "v1" } });
    const ref = (await r.files.put(CLIENT, { purpose: "media", bytes: MP3,
      extension: "mp3" }) as any).ref;
    const i: any = await t.isolate(CLIENT, { ref, seconds: 30 });
    expect(i).toMatchObject({ ok: true, actualCost: 120_000 });
    const over: any = await t.isolate(CLIENT, { ref, seconds: 30 }, 5);
    expect(over.message).toContain("over the cap");
  });
  it("dubs into each language and stores one file for each", async () => {
    const s = scripted(
      (q) => q.url.endsWith("/v1/dubbing/project") ? json(200,
        { project_id: "p1", status: "created" }) : undefined,
      (q) => q.method === "POST" && q.url.endsWith("/language") ? json(200,
        { language_id: "ar", status: "dubbing" }) : undefined,
      (q) => q.url.includes("/language/ar") ? json(200, { language_id: "ar",
        status: "completed", outputs: { lossless_audio:
          "https://files.example/dub.wav" } }) : undefined,
      (q) => q.url === "https://files.example/dub.wav" ? audio(MP3)
        : undefined);
    const r = await rig({ http: s.http, mayLeave: async () => true });
    const ref = (await r.files.put(CLIENT, { purpose: "media", bytes: MP3,
      extension: "mp3" }) as any).ref;
    const t = elevenTools(r.opts);
    const d: any = await t.dub(CLIENT, { ref, seconds: 60,
      languages: ["ar"] });
    expect(d).toMatchObject({ ok: true, projectId: "p1" });
    expect(d.made).toHaveLength(1);
    const none: any = await t.dub(CLIENT, { ref, seconds: 60,
      languages: ["ar"] }, 1);
    expect(none.message).toContain("over the cap");
  });
});

describe("the cut-out through the router's checks", () => {
  const film = (frames: number) => ({ mode: "film", src: "in.mp4",
    outDir: "out", frames }) as const;
  it("plans a long film only with the host's measured rate", async () => {
    const a = await rig();
    expect(matteTools(a.opts).plan(film(300))).toMatchObject(
      { ok: false, code: "invalid-input" });
    const b = await rig({ ceilings: { runpodMatteSecondsPerFrame: 2 } });
    const p: any = matteTools(b.opts).plan(film(300));
    expect(p).toMatchObject({ ok: true, where: "runpod" });
    expect(p.estimate).toBe(Math.ceil(750_000 / 3600 * 600));
    expect(matteTools(b.opts).plan(film(10))).toMatchObject(
      { ok: true, where: "cpu", estimate: 0 });
  });
  it("holds a RunPod film to the cap, the leave setting and the key",
    async () => {
      const s = scripted();
      const r = await rig({ http: s.http, ceilings:
        { runpodMatteSecondsPerFrame: 2 } });
      const t = matteTools(r.opts, { endpointId: "ep1" });
      const cap: any = await t.cut(CLIENT, film(300), 1);
      expect(cap.message).toContain("over the cap");
      const leave: any = await t.cut(CLIENT, film(300), 10_000_000);
      expect(leave.message).toContain("does not let material leave");
      const k = await rig({ http: s.http, mayLeave: async () => true,
        ceilings: { runpodMatteSecondsPerFrame: 2 } }, { runpod: false });
      const nk: any = await matteTools(k.opts, { endpointId: "ep1" })
        .cut(CLIENT, film(300));
      expect(nk).toMatchObject({ ok: false, code: "not-connected" });
      expect(s.seen).toHaveLength(0);
    });
});
