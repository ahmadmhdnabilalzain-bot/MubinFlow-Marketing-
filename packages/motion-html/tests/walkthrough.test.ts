import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  compose, marketingParseWalkthrough, marketingWalkthrough,
  MarketingWalkthroughRefused, type MarketingWalkthroughInput,
} from "../src";
import { layoutOf, toCanvas, toWorld }
  from "../src/walkthrough/geometry";
import { scrollAt, type Plan } from "../src/walkthrough/plan";
import { calloutBox } from "../src/templates/callouts";
import { brand, brandAr } from "./fixtures";
import { seeker } from "./seek";
import {
  BOOK, BTN_A, BTN_B, makeScreens, validSpec, writePng,
} from "./walk-fixtures";

const dir = mkdtempSync(join(tmpdir(), "walk-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const files = makeScreens(dir);
const F = 1 / 30;
const narrow = join(dir, "narrow.png");
writePng(narrow, 300, 844, "#ffffff", []);

const en = () => validSpec("en", files);
const make = (s: MarketingWalkthroughInput, ar = false) =>
  marketingWalkthrough(ar ? brandAr : brand, s, undefined,
    { notes: [], sections: [] });
const wrect = (p: Plan, screen: string, r: typeof BTN_A, t: number) =>
  toWorld(p.layout, r, scrollAt(p, screen, t));

describe("a spec that misses a part is refused", () => {
  const parts = ["anchors", "canvas", "art", "choreography", "camera",
    "words", "audio", "screens"];
  it.each(parts)("without %s", (part) => {
    const s: Record<string, unknown> = { ...en() };
    delete s[part];
    expect(() => make(s as MarketingWalkthroughInput)).toThrow(
      MarketingWalkthroughRefused);
    expect(() => make(s as MarketingWalkthroughInput)).toThrow(/missing/);
  });

  it("names the sheet part that failed", () => {
    const s = { ...en(), camera: undefined };
    expect(() => make(s as unknown as MarketingWalkthroughInput))
      .toThrow(/part 5 virtual camera/);
  });

  it("accepts the valid spec", () => {
    expect(marketingParseWalkthrough(en()).canvas.duration).toBe(6);
    expect(make(en()).duration).toBe(6);
  });
});

describe("a spec that breaks a rule of a part is refused", () => {
  const bad = (f: (s: any) => void, re: RegExp) => {
    const s = JSON.parse(JSON.stringify(en()));
    f(s);
    expect(() => make(s)).toThrow(re);
  };
  it("more than three words baked in", () => bad((s) => {
    s.words[0].text = "Book in a few minutes";
  }, /at most 3 words/));
  it("a locked camera that moves", () => bad((s) => {
    s.camera.rig = "locked";
  }, /locked but moves/));
  it("a camera that moves with no move", () => bad((s) => {
    s.camera.moves = [];
  }, /no move is given/));
  it("holds that do not fill the clip", () => bad((s) => {
    s.screens[1].hold = 2;
  }, /holds add up/));
  it("no beat in the hook", () => bad((s) => {
    s.choreography.beats.shift();
  }, /no beat in the hook/));
  it("an accent that is not the brand's", () => bad((s) => {
    s.art.accent = "#00ff00";
  }, /brand's own/));
  it("a fourth colour", () => bad((s) => {
    s.art.fourth = "#ffffff";
  }, /part 3 art direction/));
  it("generated music", () => bad((s) => {
    s.audio.bed = "music";
  }, /part 7 audio/));
  it("a tap with no click", () => bad((s) => {
    s.audio.cues = s.audio.cues.filter((c: any) => c.at !== 5);
  }, /no click on the tap at 5/));
  it("a tap outside the centre 70%", () => bad((s) => {
    s.choreography.beats[0].target = { x: 60, y: 840, w: 270, h: 20 };
  }, /outside the centre 70%/));
  it("two stops too close for the cursor", () => bad((s) => {
    s.choreography.beats[0].at = 1.9;
    s.choreography.beats[2].at = 2.0;
  }, /to travel/));
  it("a beat inside a camera move", () => bad((s) => {
    s.choreography.beats[3].at = 4.4;
  }, /inside a move/));
  it("a screen that is not as wide as the first", () => bad((s) => {
    s.screens[1].file = narrow;
  }, /as wide as the first/));
});

describe("the cursor reaches each target at its beat time", () => {
  const p = make(en());
  const at = seeker(p.anims);
  const aim = p.plan.spec.choreography.beats.filter((b) =>
    b.verb === "tap" || b.verb === "point");
  it.each(aim.map((b) => [b.at, b] as const))("beat at %s s", (_t, b) => {
    if (b.verb !== "tap" && b.verb !== "point") return;
    const r = wrect(p.plan, b.screen, b.target, b.at);
    const tip = at(Math.round(b.at / F) * F)("#cur");
    expect(tip.x).toBeGreaterThan(r.x);
    expect(tip.x).toBeLessThan(r.x + r.w);
    expect(tip.y).toBeGreaterThan(r.y);
    expect(tip.y).toBeLessThan(r.y + r.h);
    expect(tip.x).toBeCloseTo(r.x + r.w / 2, 1);
    expect(tip.y).toBeCloseTo(r.y + r.h / 2, 1);
  });

  it("each move ends within one frame of its beat", () => {
    for (const b of aim) {
      const r = wrect(p.plan, b.screen, (b as any).target, b.at);
      const cx = r.x + r.w / 2;
      const end = p.anims.filter((a) => a.sel === "#cur"
        && a.to.x !== undefined && Math.abs(a.to.x - cx) < 0.01)
        .map((a) => a.start + a.dur);
      expect(end.some((e) => Math.abs(e - b.at) <= F)).toBe(true);
    }
  });

  it("a tap presses and ripples on the beat frame", () => {
    for (const b of aim.filter((x) => x.verb === "tap")) {
      const down = p.anims.filter((a) => a.sel === "#cur-s"
        && a.to.scale === 0.8).map((a) => a.start);
      const rip = p.anims.filter((a) => a.sel.startsWith("#rip"))
        .map((a) => a.start);
      expect(down.some((d) => Math.abs(d - b.at) <= F)).toBe(true);
      expect(rip.some((d) => Math.abs(d - b.at) <= F)).toBe(true);
    }
  });

  it("is at the hand-computed place for the first tap", () => {
    // Phone 7.6 by 16.2 on 1080 by 1920: stage 673.2 wide at x 203.4,
    // y 215.6, 1.7262 px per capture px; the button centre is 195, 328.
    const tip = at(1.2)("#cur");
    expect(tip.x).toBeCloseTo(540, 0);
    expect(tip.y).toBeCloseTo(781.8, 0);
  });

  it("starts off the reading start edge", () => {
    const first = at(0)("#cur");
    expect(first.x).toBeLessThan(540);
  });
});

describe("the device takes the shape of the capture", () => {
  it("a laptop screen has the aspect of a 1280 by 800 capture", () => {
    const l = layoutOf("16:9", "laptop", { w: 1280, h: 800 });
    expect(l.stage.w / l.stage.h).toBeCloseTo(1.6, 6);
    expect(l.k).toBeCloseTo(l.stage.w / 1280, 9);
    expect(l.body.y + l.body.h + l.baseH).toBeLessThan(1080);
  });
  it("a phone screen has the aspect of a 390 by 844 capture", () => {
    const l = layoutOf("9:16", "phone", { w: 390, h: 844 });
    expect(l.stage.w / l.stage.h).toBeCloseTo(390 / 844, 6);
  });
  it("a tall page takes the recipe's own aspect and scrolls", () => {
    const l = layoutOf("9:16", "phone", { w: 390, h: 12195 });
    expect(l.stage.w / l.stage.h).toBeCloseTo(7.1 / 15.7, 6);
  });
});

describe("a drag and a scroll move the cursor and the page", () => {
  const spec = () => {
    const s = JSON.parse(JSON.stringify(en()));
    s.screens[0].hold = 3.4;
    s.screens[1].hold = 2.6;
    s.choreography.beats = [
      { at: 1.2, verb: "tap", screen: "home", target: BTN_A },
      { at: 1.9, verb: "scroll", screen: "home", by: 400, dur: 0.9 },
      { at: 3.3, verb: "drag", screen: "home", target: BTN_B,
        to: { ...BTN_B, y: BTN_B.y - 60 }, dur: 0.4 },
      { at: 5.0, verb: "tap", screen: "book", target: BOOK }];
    s.audio.cues = [{ at: 1.2, cue: "click" }, { at: 1.9, cue: "whoosh" },
      { at: 3.4, cue: "whoosh" }, { at: 4.0, cue: "whoosh" },
      { at: 5.0, cue: "click" }];
    s.audio.cues = s.audio.cues.filter((c: any) => c.at !== 3.4);
    s.audio.cues.push({ at: 3.4, cue: "whoosh" });
    return s;
  };
  const p = make(spec());
  const at = seeker(p.anims);
  it("the page scrolls by its amount", () => {
    expect(at(1.0)("#p0").y).toBeCloseTo(0, 3);
    expect(at(2.8)("#p0").y).toBeCloseTo(-400 * p.plan.layout.k, 1);
  });
  it("the cursor lands on a target that has scrolled", () => {
    const r = wrect(p.plan, "home", BTN_B, 3.3);
    expect(r.y).toBeCloseTo(p.plan.layout.stage.y + 120 * p.plan.layout.k, 1);
    const tip = at(3.3)("#cur");
    expect(tip.y).toBeCloseTo(r.y + r.h / 2, 1);
    expect(tip.x).toBeCloseTo(r.x + r.w / 2, 1);
  });
  it("the drag ends on its second rectangle", () => {
    const to = wrect(p.plan, "home", { ...BTN_B, y: BTN_B.y - 60 }, 3.7);
    const tip = at(3.7)("#cur");
    expect(tip.y).toBeCloseTo(to.y + to.h / 2, 1);
  });
});

describe("a zoom lands on its rectangle", () => {
  const p = make(en());
  const at = seeker(p.anims);
  it("the camera frames the rectangle in the middle", () => {
    const cam = at(4.8)("#cam");
    const r = toWorld(p.plan.layout, BOOK, 0);
    const c = toCanvas({ s: cam.scale, x: cam.x, y: cam.y },
      { x: r.x + r.w / 2, y: r.y + r.h / 2 });
    expect(c.x).toBeCloseTo(540, 0);
    expect(c.y).toBeCloseTo(960, 0);
    expect(cam.scale).toBeGreaterThan(1.3);
    expect(r.w * cam.scale).toBeLessThanOrEqual(0.7 * 1080);
  });
  it("it has not moved before it starts", () => {
    expect(at(3.9)("#cam").scale).toBe(1);
  });
  it("a close-up near an edge never shows the void round the screen", () => {
    const s = JSON.parse(JSON.stringify(en()));
    const edge = { x: 8, y: 380, w: 110, h: 64 };
    s.camera.moves[0].rect = edge;
    s.choreography.beats[3].target = edge;
    const q = make(s);
    const cam = seeker(q.anims)(4.8)("#cam");
    const st = q.plan.layout.stage;
    expect(cam.x).toBeLessThanOrEqual(-cam.scale * st.x + 1e-6);
    expect(cam.x + cam.scale * (st.x + st.w)).toBeGreaterThanOrEqual(1080);
  });
  it("a screen that enters with a zoom frames its rectangle", () => {
    const s = JSON.parse(JSON.stringify(en()));
    s.screens[1].move = { kind: "zoom", rect: BOOK, dur: 0.8 };
    s.camera.moves = [];
    s.audio.cues = s.audio.cues.filter((c: any) => c.at !== 4);
    const q = make(s);
    const cam = seeker(q.anims)(3.8)("#cam");
    expect(cam.scale).toBeGreaterThan(1.3);
  });
});

describe("Arabic mirrors the moves and the reading edge", () => {
  const e = make(en());
  const a = make(validSpec("ar", files), true);
  const x0 = (p: typeof e, sel: string) => p.anims.find((n) =>
    n.sel === sel && n.from.x !== undefined)!.from.x!;
  it("a slide comes in from the other side", () => {
    const w = e.plan.layout.stage.w;
    expect(x0(e, "#s1")).toBeCloseTo(w, 3);
    expect(x0(a, "#s1")).toBeCloseTo(-w, 3);
  });
  it("the cursor starts at the right edge", () => {
    expect(x0(a, "#cur")).toBeGreaterThan(540);
    expect(x0(e, "#cur")).toBeLessThan(540);
  });
  it("the label hangs from the right edge of the ring", () => {
    const b = { ...(en().choreography.beats[1] as any),
      target: { x: 30, y: 120, w: 200, h: 60 } };
    const le = calloutBox(e.plan, b);
    const la = calloutBox(a.plan, { ...b, label: "عروض فورية" });
    expect(le.label.start).toBeCloseTo(le.ring.x, 3);
    expect(la.label.start).toBeCloseTo(1080 - (la.ring.x + la.ring.w), 3);
    expect(la.ring.x + la.ring.w).toBeGreaterThan(le.ring.x + le.ring.w - 1);
  });
  it("the page, the arrow and the cursor art mirror", () => {
    const html = compose(a, brandAr, "9:16").html;
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('class="rtl"');
    expect(a.css).toContain(".rtl .cav{transform:scaleX(-1)}");
    expect(a.css).toContain(".rtl .arrow{transform:scaleX(-1)");
    expect(e.dir).toBe("ltr");
    expect(a.dir).toBe("rtl");
  });
  it("words are split by word, never by letter", () => {
    const spans = [...a.html.matchAll(/id="(?:ww|cw)[^"]*">([^<]*)</g)]
      .map((m) => m[1]);
    expect(spans).toEqual(["عروض", "فورية", "احجز", "خلال", "دقائق"]);
  });
});

describe("a render of the same spec is the same page", () => {
  it("composes the same html twice", () => {
    const one = compose(make(en()), brand, "9:16").html;
    const two = compose(make(en()), brand, "9:16").html;
    expect(two).toBe(one);
  });
});
