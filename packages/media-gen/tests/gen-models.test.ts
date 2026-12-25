// LEDGER 4pa, 4pb, 4pc: one allow-list, and every place that picks a
// generation model refuses a name that is not on it.
import { describe, expect, it } from "vitest";
import list from "../../../org/gen-models.json";
import {
  CATALOGUE, FAL_ENDPOINTS, genModelIds, genModelOf, RULES_TABLE,
  routeTable, whyNotAllowed,
} from "../src";
import { DIALECTS } from "../src/prompt-dialects";
import { planFalOp, validateFal } from "../src";
import { CLIENT, request, rig, sheet } from "./kit";

describe("the allow-list", () => {
  it("is read from org/gen-models.json: five models, each with its "
    + "ledger id", () => {
    expect(genModelIds("picture").sort())
      .toEqual(["flux_3_1", "muse_image_2", "nano_banana_3"]);
    expect(genModelIds("video").sort())
      .toEqual(["happy_wan", "muse_video_2_0"]);
    for (const e of [...list.picture, ...list.video]) {
      expect(e.ledger).toMatch(/^4(p[a-c]|zm)$/);
    }
  });
  it("knows each model by the names the code uses, and no others", () => {
    expect(genModelOf("picture", "nano_banana_3"))
      .toBe("nano_banana_3");
    expect(genModelOf("video", "alibaba/happy-wan/image-to-video"))
      .toBe("happy_wan");
    expect(genModelOf("video", "muse_video_2_0")).toBe("muse_video_2_0");
    for (const n of ["gemini-nano-banana-2.1", "gpt-image-2.6-sunburst",
      "bytedance/seedance-2.5/text-to-video", "happy_wan_prime",
      "alibaba/happy-wan-prime/text-to-video", "kling3_0", ""]) {
      expect(whyNotAllowed(n.includes("image") || n.includes("banana")
        ? "picture" : "video", n), n).toContain("not an allowed");
    }
  });
  it("keeps a picture name off the video list and the reverse", () => {
    expect(whyNotAllowed("video", "nano_banana_3")).not.toBeNull();
    expect(whyNotAllowed("picture", "happy_wan")).not.toBeNull();
  });
});

describe("what the code holds is on the list", () => {
  it("has video rows, rules, catalogue rows and dialects for the "
    + "allowed models only", () => {
    for (const [e, m] of Object.entries(FAL_ENDPOINTS)) {
      if (m.model === "happy_wan_prime") continue;
      expect(genModelOf(genModelIds("picture").includes(m.model)
        ? "picture" : "video", e), e).toBe(m.model);
    }
    for (const r of RULES_TABLE) {
      expect(genModelIds("video")).toContain(r.id);
    }
    for (const r of CATALOGUE) {
      expect(genModelIds("video")).toContain(r.id);
    }
    expect(Object.keys(DIALECTS).sort())
      .toEqual(["flux", "happy-wan", "muse", "muse-image",
        "nano-banana"]);
  });
  it("prices only the three models on the route table", () => {
    const models = new Set(routeTable().map((r) => r.model));
    expect([...models].sort()).toEqual(["Happy Wan", "Muse Video 2.0",
      "Nano Banana 3"]);
  });
});

describe("every picking site refuses a model off the list", () => {
  const off = [
    ["image", "google", "gemini-nano-banana-2.1"],
    ["image", "openai", "gpt-image-2.6-sunburst"],
    ["image", "higgsfield", "ideogram/v4.0"],
    ["video", "higgsfield", "bytedance/seedance-2.5/text-to-video"],
    ["video", "higgsfield", "alibaba/happy-wan-prime/text-to-video"],
    ["video", "google", "gemini-omni-1.2-flash"],
    ["video", "fal", "bytedance/seedance-2.0/text-to-video"],
  ] as const;
  it("the router refuses it in estimate and in generate, with no call",
    async () => {
      for (const [kind, provider, model] of off) {
        const r = await rig({ mayLeave: async () => true });
        const ref = await sheet(r, { kind, prompt: "a loaf" });
        for (const f of [r.media.estimate, r.media.generate]) {
          const a: any = await f(CLIENT, request(kind, {
            requestSheet: ref, provider, model } as never));
          expect(a.ok, `${provider} ${model}`).toBe(false);
        }
      }
    });
  it("the router refuses an off-list model named by the host's setting",
    async () => {
      for (const [kind, provider, model] of off) {
        const r = await rig({ models: { [kind]: { finished:
          { provider, model } } } as never });
        const ref = await sheet(r, { kind, prompt: "a loaf" });
        const a: any = await r.media.estimate(CLIENT,
          request(kind, { requestSheet: ref }));
        expect(a.ok, `${provider} ${model}`).toBe(false);
      }
    });
});

describe("Muse Video 2 only (LEDGER 4pa)", () => {
  const OTHER = ["muse_video_1", "muse_video_2", "muse_video_3_0",
    "meta/muse-video-1", "meta/muse-video-1/text-to-video",
    "meta/muse-video-3/text-to-video", "fal-ai/muse-pose",
    "meta/muse-pose/video-to-video", "muse"];
  it("is named Muse Video 2, with muse_video_2_0 and meta/muse-video-2/*",
    () => {
      const m = list.video.find((e) => e.id === "muse_video_2_0")!;
      expect(m.name).toBe("Muse Video 2");
      for (const n of m.names) {
        expect(n === "muse_video_2_0"
          || n.startsWith("meta/muse-video-2/"), n).toBe(true);
      }
    });
  it("refuses any other Muse version or id at the list, the "
    + "endpoint check and the operation planner", () => {
    for (const n of OTHER) {
      expect(genModelOf("video", n), n).toBeUndefined();
      expect(whyNotAllowed("video", n), n).toContain("not an allowed");
      const v = validateFal(n.includes("/") ? n : `meta/${n}`,
        { prompt: "a loaf" });
      expect(v.ok, n).toBe(false);
      const p: any = planFalOp(n, "text-to-video", { prompt: "a loaf" },
        { check: { notes: [], sections: [] } });
      expect(p.ok, n).toBe(false);
    }
  });
  it("the router refuses another Muse in estimate and generate",
    async () => {
      for (const model of OTHER) {
        const r = await rig({ mayLeave: async () => true });
        const ref = await sheet(r, { kind: "video", prompt: "a loaf" });
        for (const f of [r.media.estimate, r.media.generate]) {
          const a: any = await f(CLIENT, request("video", {
            requestSheet: ref, provider: "fal", model } as never));
          expect(a.ok, model).toBe(false);
        }
      }
    });
});
