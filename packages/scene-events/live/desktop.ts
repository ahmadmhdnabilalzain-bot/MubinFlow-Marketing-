// The desktop sections of the live run: real mouse, wheel, scroll and
// resize in headless Chromium, one look reacting to each event.
import type { Page } from "playwright-core";
import { P } from "./bundle";
import { shot, type Kit } from "./kit";

type Box = { x: number; y: number; w: number; h: number };
const box = (pg: Page, id: string) => P<Box>(pg, "box", id);
const KEYS = ["opacity", "scale", "glow", "turn", "shiftX", "shiftY"];

export async function appear(k: Kit, pg: Page): Promise<void> {
  k.say("\n## appear: plays when the panel comes into view");
  await pg.evaluate(() => window.scrollTo(0, 4000));
  await P(pg, "mount", "appear");
  await pg.waitForTimeout(200);
  const a = await shot(k, pg, "appear", "appear-1-below-fold", KEYS);
  await P(pg, "scrollTo", "appear", 0.4);
  await pg.waitForTimeout(450);
  const b = await shot(k, pg, "appear", "appear-2-playing", KEYS);
  await pg.waitForTimeout(1100);
  const c = await shot(k, pg, "appear", "appear-3-shown", KEYS);
  k.check("held its first value while out of view", a.p["opacity"] === 0);
  k.check("mid-play values lie between first and last",
    b.p["opacity"]! > 0 && b.p["opacity"]! < 1);
  k.check("ended on the last value exactly", c.p["opacity"] === 1
    && c.p["scale"] === 1 && c.p["glow"] === 0.8);
  await pg.evaluate(() => window.scrollTo(0, 6500));
  await pg.waitForTimeout(200);
  const d = await shot(k, pg, "appear", "appear-4-left-view", KEYS);
  k.check("stays shown after leaving view (once)", d.p["opacity"] === 1);
}

export async function scrollInView(k: Kit, pg: Page): Promise<void> {
  k.say("\n## scroll in view: progress of the pass through the viewport");
  await P(pg, "mount", "scrollInView");
  const vh = 700;
  for (const [n, frac] of [["1-entering", 1.0], ["2-middle", 0.5],
    ["3-passed", -0.4]] as const) {
    await P(pg, "scrollTo", "scrollInView", frac);
    await pg.waitForTimeout(80);
    const b = await box(pg, "scrollInView");
    const want = Math.min(1, Math.max(0, (vh - b.y) / (vh + b.h)));
    const s = await shot(k, pg, "scrollInView", `scroll-in-view-${n}`,
      ["turn", "glow"]);
    k.check(`${n}: progress ${(s.s["progress"] as number).toFixed(3)}`
      + ` matches the page geometry ${want.toFixed(3)}`,
    Math.abs((s.s["progress"] as number) - want) < 0.01);
  }
}

export async function whileScrolling(k: Kit, pg: Page): Promise<void> {
  k.say("\n## while scrolling: level follows scroll speed, then settles");
  await P(pg, "mount", "whileScrolling");
  await P(pg, "scrollTo", "whileScrolling", 0.3);
  await pg.waitForTimeout(300);
  const a = await shot(k, pg, "whileScrolling", "while-scrolling-1-rest",
    ["scale", "glow"]);
  await pg.mouse.move(500, 300);
  for (let i = 0; i < 8; i++) {
    await pg.mouse.wheel(0, 160); await pg.waitForTimeout(16);
  }
  const b = await shot(k, pg, "whileScrolling", "while-scrolling-2-fast",
    ["scale", "glow"]);
  await pg.waitForTimeout(1200);
  const c = await shot(k, pg, "whileScrolling", "while-scrolling-3-idle",
    ["scale", "glow"]);
  k.check("at rest before scrolling", a.s["level"] === 0);
  k.check("rises while scrolling fast", (b.s["level"] as number) > 0.3);
  k.check("settles back to rest", c.s["level"] === 0 && c.p["glow"] === 0.1);
}

export async function hover(k: Kit, pg: Page): Promise<void> {
  k.say("\n## hover: a real pointer enters and leaves");
  await P(pg, "mount", "hover");
  await P(pg, "scrollTo", "hover", 0.3);
  const b = await box(pg, "hover");
  await pg.mouse.move(b.x + 160, b.y + 100, { steps: 4 });
  await pg.waitForTimeout(500);
  const on = await shot(k, pg, "hover", "hover-1-inside", ["scale", "glow"]);
  await pg.mouse.move(5, 5, { steps: 4 });
  await pg.waitForTimeout(500);
  const off = await shot(k, pg, "hover", "hover-2-left", ["scale", "glow"]);
  k.check("inside: the hover values", on.p["scale"]! > 1.19
    && on.p["glow"]! > 0.99);
  k.check("outside: back to the first values", off.p["scale"] === 1
    && Math.abs(off.p["glow"]! - 0.1) < 1e-9);
}

export async function mouseMove(k: Kit, pg: Page): Promise<void> {
  k.say("\n## mouse move: parameters follow the pointer's place");
  await P(pg, "mount", "mouseMove");
  await P(pg, "scrollTo", "mouseMove", 0.3);
  const b = await box(pg, "mouseMove");
  const at = async (n: string, fx: number, fy: number) => {
    await pg.mouse.move(b.x + b.w * fx, b.y + b.h * fy, { steps: 5 });
    await pg.waitForTimeout(800);
    return shot(k, pg, "mouseMove", `mouse-move-${n}`,
      ["shiftX", "shiftY"]);
  };
  const l = await at("1-left", 0.01, 0.5), r = await at("2-right", 0.99, 0.5);
  const t = await at("3-top", 0.5, 0.01);
  await pg.mouse.move(5, 5, { steps: 4 });
  await pg.waitForTimeout(900);
  const o = await shot(k, pg, "mouseMove", "mouse-move-4-left-element",
    ["shiftX", "shiftY"]);
  k.check("left edge pulls it left", l.p["shiftX"]! < -45);
  k.check("right edge pulls it right", r.p["shiftX"]! > 45);
  k.check("top edge lifts it", t.p["shiftY"]! < -20);
  k.check("leaving returns it to the centre", Math.abs(o.p["shiftX"]!) < 1);
}
