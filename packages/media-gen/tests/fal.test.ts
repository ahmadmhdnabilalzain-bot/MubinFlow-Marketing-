// The three allowed models on fal (LEDGER 4pa, 4pc): every function is
// a typed operation checked against fal's own schema (fal-schemas.json,
// read from fal's OpenAPI), priced from the table, and runnable through
// the queue. No call is made to fal.
import { beforeAll, describe, expect, it } from "vitest";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";
import list from "../../../org/gen-models.json";
import {
  FAL_ENDPOINTS, falCost, falEndpoint, falFunctions, falParamCount,
  genModelIds,
  planFalOp, runFalOp, validateFal,
} from "../src";
import { CLIENT, falQueue, request, rig, sheet } from "./kit";

const IMG = "https://example.com/a.png";
const VID = "https://example.com/a.mp4";
const AUD = "https://example.com/a.mp3";

/** The smallest valid input of each function. */
const MIN: Record<string, Record<string, unknown>> = {
  "generate": { prompt: "a loaf" },
  "edit": { prompt: "make it blue", image_urls: [IMG] },
  "upsample": { image_urls: [IMG], resolution: "2K" },
  "layers": { image_url: IMG },
  "segment": { image_url: IMG, objects: ["the tin"] },
  "dense-perception": { image_url: IMG, task: "metric_depth" },
  "svg-layering": { image_urls: [IMG], prompt: "layers" },
  "video-to-image": { video_url: VID, prompt: "the best frame" },
  "text-to-video": { prompt: "a baker" },
  "image-to-video": { prompt: "she smiles", image_url: IMG },
  "reference-to-video": { prompt: "@Image1 walks",
    reference_image_urls: [IMG] },
  "video-to-video": { prompt: "make it night", video_urls: [VID] },
  "continue-video": { prompt: "then she leaves", video_url: VID },
  "edit-video": { prompt: "claymation", video_url: VID },
  "extend-video": { prompt: "and on", video_url: VID },
};
const minFor = (model: string, fn: string) => model === "happy_wan"
  && fn === "image-to-video" ? { prompt: "she smiles",
    start_image_url: IMG } : MIN[fn]!;

const MODELS = [...list.picture, ...list.video];

describe("the functions each model has on fal", () => {
  it("holds the endpoints of the allow-list, 8 + 2 + 2 + 5 + 5, each in the "
    + "schemas read from fal", () => {
    const n = MODELS.map((m) => m.functions.length);
    expect(n).toEqual([8, 2, 2, 5, 5]);
    for (const m of MODELS) {
      for (const f of m.functions) {
        expect(FAL_ENDPOINTS[f.endpoint]?.model, f.endpoint).toBe(m.id);
        expect(FAL_ENDPOINTS[f.endpoint]?.fn).toBe(f.fn);
      }
    }
    const held = Object.keys(FAL_ENDPOINTS).filter((e) =>
      FAL_ENDPOINTS[e]!.model !== "happy_wan_prime");
    expect(held.sort()).toEqual(MODELS.flatMap((m) =>
      m.functions.map((f) => f.endpoint)).sort());
  });
  it("counts the fields of each endpoint (the report's table)", () => {
    const c = (e: string) => falParamCount(e);
    expect(c("meta/muse-video-2/text-to-video")).toBe(4);
    expect(c("meta/muse-video-2/continue-video")).toBe(7);
    expect(c("alibaba/happy-wan/reference-to-video")).toBe(9);
    expect(c("google/nano-banana-3")).toBe(14);
    // 19 since fal added image_size (snapshot of 2026-12-24).
    expect(c("google/nano-banana-3/edit")).toBe(19);
  });
  it("records Happy Wan Prime's parameters and does not allow it", () => {
    const rec = Object.keys(FAL_ENDPOINTS).filter((e) =>
      e.includes("/prime/"));
    expect(rec).toHaveLength(5);
    expect(list.recorded[0]!.functions).toHaveLength(5);
    // What Prime adds: HDR, and up to 4K in the page's words.
    expect(FAL_ENDPOINTS["alibaba/happy-wan/prime/text-to-video"]!
      .params.hdr).toBeDefined();
    expect(genModelIds("video")).not.toContain("happy_wan_prime");
  });
});

/** No reference note is held in these tests: said outright. */
const CK = { check: { notes: [], sections: [] } };

describe("a typed operation for every function", () => {
  for (const m of MODELS) {
    for (const f of m.functions) {
      it(`${m.id} ${f.fn}: valid input plans and prices`, () => {
        const op: any = planFalOp(m.id, f.fn, minFor(m.id, f.fn), CK);
        if (f.fn === "text-to-video") {
          // no film from words alone, though the maker offers it
          expect(op.message).toContain("never made from words alone");
          return;
        }
        expect(op.endpoint).toBe(f.endpoint);
        expect(op.cost).toBeGreaterThan(0);
        expect(falFunctions(m.id)).toContain(f.fn);
        expect(falEndpoint(m.id, f.fn)).toBe(f.endpoint);
      });
    }
  }
  it("refuses a function the model does not have", () => {
    const e: any = planFalOp("muse_video_2_0", "upsample", MIN.upsample!, CK);
    expect(e.ok).toBe(false);
    expect(e.message).toContain("has no function");
    const s: any = planFalOp("seedance", "text-to-video",
      MIN["text-to-video"]!, CK);
    expect(s.message).toContain("not an allowed model");
  });
});

describe("the schema check", () => {
  const hw = "alibaba/happy-wan/reference-to-video";
  const bad = (ep: string, input: Record<string, unknown>) =>
    (validateFal(ep, input) as any).message as string;
  it("refuses an unknown field, a missing one and a wrong type", () => {
    expect(bad(hw, { prompt: "x", seed: 1 })).toContain("not a field");
    expect(bad(hw, {})).toContain("prompt is required");
    expect(bad(hw, { prompt: 1 })).toContain("is text");
    expect(bad(hw, { prompt: "x", audio: "yes" })).toContain("true or false");
  });
  it("refuses a value off its list or outside its range", () => {
    expect(bad(hw, { prompt: "x", resolution: "4k" })).toContain("one of");
    expect(bad(hw, { prompt: "x", duration: 46 })).toContain("at most 45");
    expect(bad(hw, { prompt: "x", duration: 1 })).toContain("at least 2");
    expect(bad("meta/muse-video-2/text-to-video", { prompt: "x",
      resolution: "1080p" })).toContain("720p");
    expect(bad("meta/muse-video-2/text-to-video", { prompt: "x",
      duration: 31 })).toContain("at most 30");
  });
  it("counts the items of a list and checks each address", () => {
    const many = Array(51).fill(IMG);
    expect(bad(hw, { prompt: "x", reference_image_urls: many }))
      .toContain("at most 50");
    expect(bad(hw, { prompt: "x", reference_image_urls: ["http://a/b"] }))
      .toContain("https address");
    expect(validateFal(hw, { prompt: "x", reference_audio_urls: [AUD],
      reference_image_urls: ["data:image/png;base64,AAAA"] }).ok).toBe(true);
    expect(bad("google/nano-banana-3/layer-decomposition", { image_url: IMG,
      layers: ["a", "b"] })).toContain("at least 3");
  });
  it("allows null where the schema does, and refuses it elsewhere", () => {
    expect(validateFal("alibaba/happy-wan/text-to-video",
      { prompt: "x", duration: null }).ok).toBe(true);
    expect(bad("meta/muse-video-2/text-to-video", { prompt: "x",
      duration: null })).toContain("null");
  });
  it("refuses an endpoint that is not an allowed model's", () => {
    expect(bad("alibaba/happy-wan/prime/text-to-video", { prompt: "x" }))
      .toContain("recorded only");
    expect(bad("fal-ai/other", { prompt: "x" })).toContain("not an endpoint");
  });
});

describe("what each function costs, from fal's table", () => {
  it("prices Muse at USD 0.08 a second, input film included", () => {
    expect(falCost("meta/muse-video-2/text-to-video", { duration: 5 }))
      .toBe(400_000);
    expect(falCost("meta/muse-video-2/continue-video", { duration: 5 },
      { inputSeconds: 10 })).toBe(1_200_000);
  });
  it("prices Happy Wan by tier, and an edit by its source's seconds", () => {
    const e = "alibaba/happy-wan/text-to-video";
    expect(falCost(e, { duration: 5, resolution: "480p" })).toBe(250_000);
    expect(falCost(e, { duration: 5, resolution: "720p" })).toBe(500_000);
    expect(falCost(e, { duration: 5 })).toBe(1_000_000);
    expect(falCost(e, { duration: null })).toBe(9_000_000);
    expect(falCost("alibaba/happy-wan/edit-video", {},
      { inputSeconds: 10 })).toBe(2_000_000);
    expect(falCost("alibaba/happy-wan/extend-video", { duration: 5,
      resolution: "720p" }, { inputSeconds: 10 })).toBe(1_500_000);
  });
  it("prices a picture by tokens and the number made", () => {
    const one = falCost("google/nano-banana-3", { resolution: "1K",
      prompt: "abcd" }) as number;
    const four = falCost("google/nano-banana-3", { resolution: "1K",
      num_images: 4, prompt: "abcd" }) as number;
    expect(one).toBe(39_530 + 17_640 + 2);
    expect(four - one).toBeGreaterThanOrEqual(3 * 39_529);
    expect(four).toBeGreaterThan(3 * one / 2);
    const k8 = falCost("google/nano-banana-3", { resolution: "8K",
      prompt: "a" }) as number;
    expect(k8).toBeGreaterThan(one * 4);
  });
});

describe("running an operation", () => {
  // the pre-make gate is open for these fakes, injected in code (4tr)
  beforeAll(() => injectGate(openGate()));

  it("sends one submit to the endpoint and returns every file", async () => {
    const s = falQueue("image", (i) => new Uint8Array([137, 80, i]), 3);
    const r = await rig({ http: s.http });
    const op: any = planFalOp("nano_banana_3", "layers", MIN.layers!, CK);
    const out: any = await runFalOp({ client: CLIENT, planId: "plan-call-1",
      key: "id:secret",
      http: s.http, timeoutMs: 60_000, filmDelivery: "inline",
      sleep: async () => {}, ceilings: {}, references: [] } as any, op);
    expect(out.ok).toBe(true);
    expect(out.files).toHaveLength(4);
    const post = s.seen.filter((x) => x.method === "POST");
    expect(post).toHaveLength(1);
    expect(post[0]!.url).toBe("https://queue.fal.run/google/nano-banana-3/"
      + "layer-decomposition");
    expect(post[0]!.headers.authorization).toBe("Key id:secret");
    expect(JSON.parse(post[0]!.body!)).toEqual({ image_url: IMG });
    void r;
  });
});

describe("a sheet picks the function by its references", () => {
  const ask = (ref: string, model: string, o: object = {}) =>
    request("video", { requestSheet: ref, provider: "fal", model, ...o });
  const send = async (model: string, refs: object[], o: object = {}) => {
    const s = falQueue("video");
    const r = await rig({ http: s.http, mayLeave: async () => true });
    const files = [];
    for (const x of refs as any[]) {
      const f: any = await r.files.put(CLIENT, { purpose: "logo",
        bytes: new Uint8Array([137, 80, 78, 71, 1]), extension: "png" });
      files.push({ file: f.ref, ...(x.role ? { role: x.role } : {}) });
    }
    const ref = await sheet(r, { kind: "video", prompt: "a baker",
      ...(files.length ? { references: files } : {}) });
    const g: any = await r.media.generate(CLIENT, ask(ref, model, o));
    return { g, s, body: s.seen[0] ? JSON.parse(s.seen[0].body ?? "{}")
      : null, url: s.seen[0]?.url };
  };
  it("muse: words, one first picture, or reference pictures", async () => {
    const a = await send("muse_video_2_0", []);
    expect(a.g.message).toContain("never made from words alone");
    expect(a.s.seen).toHaveLength(0);
    const b = await send("muse_video_2_0", [{ role: "first-frame" }]);
    expect(b.url).toContain("muse-video-2/image-to-video");
    expect(b.body.image_url).toMatch(/^data:image\/png;base64,/);
    const c = await send("muse_video_2_0", [{}, {}]);
    expect(c.url).toContain("muse-video-2/reference-to-video");
    expect(c.body.reference_image_urls).toHaveLength(2);
  });
  it("happy wan: a start and an end frame, or reference pictures",
    async () => {
      const a = await send("happy_wan", [{ role: "first-frame" },
        { role: "last-frame" }]);
      expect(a.url).toContain("happy-wan/image-to-video");
      expect(Object.keys(a.body)).toEqual(expect.arrayContaining(
        ["start_image_url", "end_image_url"]));
      expect(a.body.audio).toBe(false);
      const b = await send("happy_wan", [{}]);
      expect(b.url).toContain("happy-wan/reference-to-video");
    });
  it("refuses what a model cannot do, before any call", async () => {
    const m = await send("muse_video_2_0", [{ role: "last-frame" }]);
    expect(m.g.message).toContain("no last frame");
    const big = await send("muse_video_2_0",
      [{ role: "first-frame" }], { asked: { width: 1080,
      height: 1920, lengthSeconds: 5, format: "mp4" } });
    // a 1080p ask is made at 720p and resized at the export
    expect(big.body.resolution).toBe("720p");
    const mix = await send("happy_wan", [{ role: "first-frame" }, {}]);
    expect(mix.g.message).toContain("cannot be mixed");
    expect(mix.s.seen).toHaveLength(0);
  });
  it("nano banana 3: words, or an edit with a mask", async () => {
    const s = falQueue("image");
    const r = await rig({ http: s.http, mayLeave: async () => true });
    const put = async () => ((await r.files.put(CLIENT, { purpose: "logo",
      bytes: new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13,
        73, 72, 68, 82, 0, 0, 0, 8, 0, 0, 0, 8, 8, 6]),
      extension: "png" })) as any).ref as string;
    const a = await put();
    const ref = await sheet(r, { kind: "image", prompt: "a loaf",
      references: [{ file: a }, { file: a, role: "mask" }] });
    const g: any = await r.media.generate(CLIENT, request("image", {
      requestSheet: ref, provider: "fal", model: "nano_banana_3" }));
    expect(g.ok).toBe(true);
    expect(s.seen[0]!.url).toBe("https://queue.fal.run/google/"
      + "nano-banana-3/edit");
    const body = JSON.parse(s.seen[0]!.body!);
    expect(body.image_urls).toHaveLength(1);
    expect(body.mask_url).toMatch(/^data:image\/png/);
  });
});
