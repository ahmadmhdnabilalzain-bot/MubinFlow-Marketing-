// The social path of stills (LEDGER 4nt, 4nm): a template family lays
// the slide, at the network's size, and a spill stops the piece.
import fs from "node:fs";
import { describe as d, expect, it } from "vitest";
import { marketingChromiumReady } from "@payroll/marketing-social-templates";
import { getProfile } from "@payroll/marketing-delivery-profiles";
import type { PieceSpec } from "@payroll/marketing-spec-cost";
import { localOcr, makePiece, ocrReady, type SocialRef } from "../src";
import { probe } from "../src/ff";
import { recordedRefs } from "../src/recorded-gate";
import { CAROUSEL, PICTURE, refs, seams, sheetOf, STORY, work }
  from "./kit";

const social: SocialRef = { sector: "retail", clientKey: "nursery",
  proof: true,
  brand: { name: "Nursery Nook", handle: "@nurserynook",
    colours: { ground: "#F4EFE6", ink: "#2B2A33", accent: "#C2570C" } },
  slides: [{ kicker: "Cot safety" }, { body: "Check every rail." },
    { cta: "Visit the shop" }] };

async function make(spec: PieceSpec, net: string, w: number, h: number,
  extra: Partial<SocialRef> = {}) {
  const dir = work(`social-${spec.id}`);
  const s = { ...seams(spec), ...(ocrReady() ? { ocr: localOcr } : {}) };
  return makePiece(spec, sheetOf(spec, net), refs(spec, dir,
    { network: net, social: { ...social, ...extra },
      comparison: recordedRefs(spec.kind === "story" ? "picture" : spec.kind,
        w, h) }, w, h), s);
}

// Without a Chromium the templates cannot be rendered: skip.
const describe = marketingChromiumReady() ? d : d.skip;

describe("social templates in stills", () => {
  it("lays a carousel by a family, at the feed size", async () => {
    const net = "instagram.carousel-item";
    // LEDGER 4op: no family has a floor pass that counts, so a studio
    // proof names one (proof: true) instead of the pick by sector.
    const r = await make(CAROUSEL, net, 1080, 1350, { family: "atelier" });
    if (!r.ok) throw new Error(`${r.stage}: ${r.reason} ${r.fixes}`);
    const d = getProfile(net)!.pixels!.deliver!;
    expect(r.files).toHaveLength(3);
    for (const f of r.files) {
      const p = await probe(f);
      expect([p.width, p.height]).toEqual([d.w, d.h]);
    }
    expect(r.log.some((l) => /laid by the \w+ family/.test(l.note)))
      .toBe(true);
    expect(r.log.some((l) => l.note.includes("drawn by motion-html")))
      .toBe(false);
  });

  it("lays a picture and a story in the asked family", async () => {
    const p = await make(PICTURE, "instagram.feed-image", 1080, 1350,
      { family: "menu" });
    if (!p.ok) throw new Error(`${p.stage}: ${p.reason}`);
    expect(p.log.some((l) => l.note.includes("the menu family")))
      .toBe(true);
    const s = await make(STORY, "instagram.story-image", 1080, 1920,
      { family: "poster" });
    if (!s.ok) throw new Error(`${s.stage}: ${s.reason}`);
    expect(s.files).toHaveLength(3);
    expect(fs.statSync(s.files[0] as string).size).toBeGreaterThan(5000);
  });

  it("refuses a held family asked for by name", async () => {
    const r = await make(PICTURE, "instagram.feed-image", 1080, 1350,
      { family: "hearth", proof: false });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.reason).toMatch(/is held/);
  });

  it("stops the piece when a slide's text cannot fit", async () => {
    const long = { ...PICTURE, id: "nn-pic-long", beats: [{ t: 0,
      picture: "changing table", voice: "", text:
      "A".repeat(60).split("").map((_, i) => `word${i}`).join(" ") }] };
    const r = await make(long, "instagram.feed-image", 1080, 1350,
      { family: "hearth" });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.stage).toBe("text");
    expect(r.reason).toMatch(/headline is \d+ characters|spill|template/);
  });
});
