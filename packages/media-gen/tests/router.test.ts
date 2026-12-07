// The Media form as a whole: what it sends where, what it refuses
// before any money moves, and what it stores and records.
import { describe, expect, it } from "vitest";
import {
  b64, CLIENT, dec, enc, imageAnswer, json, PNG, request, rig, scripted,
  sha, sheet,
} from "./kit";

const ask = (r: any, ref: string, o: object = {}) =>
  request("image", { requestSheet: ref, ...o });

describe("who answers which call", () => {
  it("sends other calls to the form it wraps", async () => {
    const r = await rig();
    await r.media.analyse(CLIENT, "x");
    await r.media.renderPiece(CLIENT, {} as any);
    await r.media.render(CLIENT, {} as any);
    expect(r.calls).toEqual(["analyse", "renderPiece", "render"]);
  });
  it("sends a render step to the wrapped form, not a provider",
    async () => {
      const r = await rig();
      const q = request("image", { step: "render", provider: "studio",
        requestSheet: "x/y.json" });
      expect(await r.media.estimate(CLIENT, q)).toEqual(
        { ok: true, estimate: 0 });
      await r.media.generate(CLIENT, q);
      expect(r.calls).toEqual(["estimate", "generate"]);
    });
  it("refuses a provider it has no adapter for, never priced at zero",
    async () => {
      const r = await rig();
      const ref = await sheet(r, { kind: "image", prompt: "x" });
      const q = ask(r, ref, { provider: "someprovider" });
      for (const f of [r.media.estimate, r.media.generate]) {
        expect(await f(CLIENT, q)).toMatchObject({ ok: false,
          code: "not-connected" });
      }
      expect(r.calls).toEqual([]);
    });
  it("refuses a model its table does not price, and steps other than "
    + "generate", async () => {
    const r = await rig();
    const ref = await sheet(r, { kind: "image", prompt: "x" });
    expect(await r.media.estimate(CLIENT, ask(r, ref,
      { model: "some-new-model" }))).toMatchObject({ ok: false,
      code: "invalid-input" });
    expect(await r.media.estimate(CLIENT, ask(r, ref,
      { step: "upscale" }))).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
});

describe("keys", () => {
  it("refuses 'not-connected' and names the secret, calling nothing",
    async () => {
      const s = scripted(() => imageAnswer());
      const r = await rig({ http: s.http },
        { google: false, elevenlabs: true });
      const ref = await sheet(r, { kind: "image", prompt: "x" });
      const g: any = await r.media.generate(CLIENT, ask(r, ref));
      expect(g).toMatchObject({ ok: false, code: "not-connected" });
      expect(g.message).toContain('"media-google-key"');
      expect(s.seen).toHaveLength(0);
      // The estimate needs no key: it answers from the table.
      expect((await r.media.estimate(CLIENT, ask(r, ref))).ok).toBe(true);
    });
  it("scrubs a key the provider echoes back in a refusal",
    async () => {
      const bad = scripted((q) => json(500, { error: { message:
        `bad ${q.headers["x-goog-api-key"]}` } }));
      const r2 = await rig({ http: bad.http });
      const g = await r2.media.generate(CLIENT, ask(r2,
        await sheet(r2, { kind: "image", prompt: "x" })));
      expect(JSON.stringify(g)).not.toContain(r2.key.google);
      expect(JSON.stringify(g)).toContain("[key]");
    });
});

describe("a stale price", () => {
  it("makes estimate and generate refuse until the pages are read again",
    async () => {
      const s = scripted(() => imageAnswer());
      const r = await rig({ http: s.http, maxPriceAgeDays: 30 });
      const ref = await sheet(r, { kind: "image", prompt: "x" });
      expect((await r.media.estimate(CLIENT, ask(r, ref))).ok).toBe(true);
      r.host.test.clock.advance(31 * 86_400_000);
      for (const f of [r.media.estimate, r.media.generate]) {
        const a: any = await f(CLIENT, ask(r, ref));
        expect(a).toMatchObject({ ok: false, code: "invalid-input" });
        expect(a.message).toContain("2026-12-06");
      }
      expect(s.seen).toHaveLength(0);
    });
});

describe("what goes out", () => {
  const pic = async (r: any) => (await r.files.put(CLIENT,
    { purpose: "logo", bytes: PNG, extension: "png" })).ref as string;
  it("keeps reference pictures home unless the client's setting allows",
    async () => {
      const s = scripted(() => imageAnswer());
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "image", prompt: "x",
        references: [{ file: await pic(r) }] });
      for (const f of [r.media.estimate, r.media.generate]) {
        expect(await f(CLIENT, ask(r, ref))).toMatchObject({ ok: false,
          code: "invalid-input" });
      }
      expect(s.seen).toHaveLength(0);
    });
  it("asks the setting per client and per provider", async () => {
    const seen: string[] = [];
    const s = scripted(() => imageAnswer());
    const r = await rig({ http: s.http, mayLeave: async (c, p) => {
      seen.push(`${c}/${p}`); return true; } });
    const ref = await sheet(r, { kind: "image", prompt: "x",
      references: [{ file: await pic(r) }] });
    const g: any = await r.media.generate(CLIENT, ask(r, ref));
    expect(g.ok).toBe(true);
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every((x) => x === `${CLIENT}/google`)).toBe(true);
    const sent = JSON.parse(s.seen[0]!.body!);
    expect(sent.input[1]).toEqual({ type: "image", mime_type: "image/png",
      data: b64(PNG) });
    expect(s.seen[0]!.body).not.toContain(CLIENT);
  });
  it("refuses a sheet that does not match its form or its kind",
    async () => {
      const r = await rig();
      const bad = await sheet(r, { kind: "image", prompt: "x",
        clientName: "Demo Bakery" });
      expect(await r.media.estimate(CLIENT, ask(r, bad)))
        .toMatchObject({ ok: false, code: "invalid-input" });
      const voice = await sheet(r, { kind: "voice", prompt: "x" });
      expect(await r.media.estimate(CLIENT, ask(r, voice)))
        .toMatchObject({ ok: false, code: "invalid-input" });
    });
});

describe("what comes back", () => {
  it("stores the file, returns it by reference with its hash, and "
    + "records it as made", async () => {
    const s = scripted(() => imageAnswer());
    const r = await rig({ http: s.http });
    const text = enc(JSON.stringify({ sheet: 1, kind: "image",
      prompt: "a loaf on a table" }));
    const put: any = await r.files.put(CLIENT, { purpose: "request-sheet",
      extension: "json", bytes: text });
    const g: any = await r.media.generate(CLIENT, ask(r, put.ref));
    expect(g.ok).toBe(true);
    const file: any = await r.files.read(CLIENT, g.result);
    expect(file.bytes).toEqual(PNG);
    expect(g.result).toMatch(/^demo-bakery\/media\/.+\.png$/);
    expect(g.hash).toBe(sha(PNG));
    const rec: any = JSON.parse(dec((await r.files.read(CLIENT,
      g.provenance) as any).bytes));
    expect(rec).toMatchObject({ record: "made-content", made: true,
      provider: "google", model: "gemini-nano-banana-2.1", kind: "image",
      requestSheetHash: sha(text), resultHash: sha(PNG),
      cost: g.actualCost, costBasis: "usage", currency: "USD",
      priceTableReadAt: "2026-12-06",
      mark: expect.stringContaining("SynthID") });
    const all = JSON.stringify(rec);
    expect(all).not.toContain("a loaf");
    expect(all).not.toContain(r.key.google);
  });
  it("says so where a provider states no mark", async () => {
    const r = await rig({ http: scripted(() => ({ status: 200,
      headers: { "content-type": "audio/mpeg" },
      body: PNG })).http });
    const ref = await sheet(r, { kind: "voice", prompt: "x", voice: {
      id: "voice-abc12345", language: "en" } });
    const g: any = await r.media.generate(CLIENT, request("voice",
      { requestSheet: ref }));
    const rec: any = JSON.parse(dec((await r.files.read(CLIENT,
      g.provenance) as any).bytes));
    expect(rec.mark).toContain("state no mark");
  });
  it("reports the money as spent when the file cannot be stored",
    async () => {
      const s = scripted(() => imageAnswer());
      const r = await rig();
      const real = r.files;
      const files = { ...real, put: async (c: string, i: any) =>
        i.purpose === "media" ? { ok: false, code: "invalid-input",
          message: "full" } : real.put(c, i) } as any;
      const r2 = await rig({ http: s.http, files });
      const ref = await sheet(r, { kind: "image", prompt: "x" });
      const g: any = await r2.media.generate(CLIENT, ask(r2, ref));
      expect(g).toMatchObject({ ok: false, code: "render-refused",
        charged: { costBasis: "usage" } });
      expect(g.charged.cost).toBeGreaterThan(0);
    });
});

describe("a call that fails after money moves", () => {
  it("is made once and never repeated by the adapter", async () => {
    let n = 0;
    const r = await rig({ http: async () => { n++;
      throw new Error("socket closed"); } });
    const ref = await sheet(r, { kind: "image", prompt: "x" });
    const g: any = await r.media.generate(CLIENT, ask(r, ref));
    expect(n).toBe(1);
    expect(g).toMatchObject({ ok: false, code: "render-refused",
      chargeUnknown: true });
  });
  it("stops a call that takes longer than the limit", async () => {
    const r = await rig({ timeoutMs: 20, http: () =>
      new Promise(() => {}) });
    const ref = await sheet(r, { kind: "image", prompt: "x" });
    expect(await r.media.generate(CLIENT, ask(r, ref)))
      .toMatchObject({ ok: false, chargeUnknown: true });
  });
});
