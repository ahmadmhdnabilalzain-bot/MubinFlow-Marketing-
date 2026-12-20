// The touch rules and the reduced-motion rules, each from a visitor
// whose real device setting says so.
import type { Browser, Page } from "playwright-core";
import { P, visit } from "./bundle";
import { shot, type Kit } from "./kit";

type Box = { x: number; y: number; w: number; h: number };

async function touchDrag(page: Page, b: Box): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  const pt = (f: number) => [{ x: b.x + b.w * f, y: b.y + b.h / 2 }];
  await cdp.send("Input.dispatchTouchEvent",
    { type: "touchStart", touchPoints: pt(0.1) });
  for (const f of [0.3, 0.5, 0.7, 0.95]) {
    await cdp.send("Input.dispatchTouchEvent",
      { type: "touchMove", touchPoints: pt(f) });
    await page.waitForTimeout(30);
  }
  await cdp.send("Input.dispatchTouchEvent",
    { type: "touchEnd", touchPoints: [] });
}

export async function touch(k: Kit, br: Browser, js: string):
  Promise<void> {
  k.say("\n## touch (390 wide, a real touch screen)");
  const { ctx, page } = await visit(br, js,
    { width: 390, height: 700, touch: true });
  await P(page, "mount", "hover");
  await P(page, "scrollTo", "hover", 0.3);
  const h = await P<Box>(page, "box", "hover");
  await page.touchscreen.tap(h.x + 160, h.y + 100);
  await page.waitForTimeout(500);
  const on = await shot(k, page, "hover", "touch-hover-1-tapped",
    ["scale", "glow"]);
  await page.touchscreen.tap(h.x + 160, h.y + 100);
  await page.waitForTimeout(500);
  const off = await shot(k, page, "hover", "touch-hover-2-tapped-again",
    ["scale", "glow"]);
  k.check("a tap shows the hover look", on.p["scale"]! > 1.19);
  k.check("a second tap puts it away", off.p["scale"] === 1);
  await touchDrags(k, page);
  await ctx.close();
}

async function touchDrags(k: Kit, page: Page): Promise<void> {
  await P(page, "mount", "mouseMove");
  await P(page, "scrollTo", "mouseMove", 0.3);
  await page.evaluate(() => {
    const w = globalThis as unknown as { moves: number };
    w.moves = 0;
    document.getElementById("mouseMove")!.addEventListener(
      "pointermove", () => { w.moves++; });
  });
  await touchDrag(page, await P<Box>(page, "box", "mouseMove"));
  await page.waitForTimeout(500);
  const moves = await page.evaluate(() => (globalThis as unknown as {
    moves: number }).moves);
  k.check(`the drag did reach the panel (${moves} touch pointermoves)`,
    moves >= 3);
  const m = await shot(k, page, "mouseMove", "touch-mouse-move-dragged",
    ["shiftX", "shiftY"]);
  k.check("a finger drag does not steer mouse move", m.p["shiftX"] === 0);
  await P(page, "mount", "scrubPosition");
  await P(page, "scrollTo", "scrubPosition", 0.3);
  await touchDrag(page, await P<Box>(page, "box", "scrubPosition"));
  await page.waitForTimeout(500);
  const s = await shot(k, page, "scrubPosition", "touch-scrub-dragged", []);
  k.check("a finger drag does not scrub (it stays a page scroll)",
    s.frame === 0);
}

export async function reduced(k: Kit, br: Browser, js: string):
  Promise<void> {
  k.say("\n## reduced motion (the visitor's own setting)");
  const { ctx, page } = await visit(br, js,
    { width: 1000, height: 700, reduced: true });
  const env = async (id: string) => P<Record<string, unknown>>(page,
    "env", id);
  for (const id of ["appear", "scrollInView", "stages", "hover",
    "mouseMove", "scrubPosition"]) await P(page, "mount", id);
  await page.waitForTimeout(150);
  k.check("the setting is read as reduced",
    (await env("appear"))["reducedMotion"] === true);
  const a = await shot(k, page, "appear", "reduced-appear",
    ["opacity", "scale", "glow"]);
  const v = await shot(k, page, "scrollInView", "reduced-scroll-in-view",
    ["turn", "glow"]);
  const st = await shot(k, page, "stages", "reduced-stages",
    ["opacity", "scale", "glow", "turn"]);
  k.check("appear: end values at once", a.p["opacity"] === 1);
  k.check("scroll in view: a fixed end value", v.p["turn"] === 180);
  k.check("stages: the last stage, not playing", st.s["playing"] === false
    && Math.abs(st.p["opacity"]! - 0.2) < 1e-9);
  await reducedPointer(k, page);
  await ctx.close();
}

async function reducedPointer(k: Kit, page: Page): Promise<void> {
  await P(page, "scrollTo", "hover", 0.3);
  const h = await P<Box>(page, "box", "hover");
  await page.mouse.move(h.x + 160, h.y + 100);
  await page.waitForTimeout(40);
  const hv = await shot(k, page, "hover", "reduced-hover-40ms",
    ["scale", "glow"]);
  k.check("hover: switched within one frame, no easing",
    hv.p["scale"] === 1.2);
  await P(page, "scrollTo", "mouseMove", 0.3);
  const m = await P<Box>(page, "box", "mouseMove");
  await page.mouse.move(m.x + m.w * 0.99, m.y + 100, { steps: 4 });
  await page.waitForTimeout(500);
  const mm = await shot(k, page, "mouseMove", "reduced-mouse-move",
    ["shiftX", "shiftY"]);
  k.check("mouse move: stays at rest", mm.p["shiftX"] === 0);
  await P(page, "scrollTo", "scrubPosition", 0.3);
  const sb = await P<Box>(page, "box", "scrubPosition");
  await page.mouse.move(sb.x + sb.w * 0.99, sb.y + 100, { steps: 4 });
  await page.waitForTimeout(500);
  const sc = await shot(k, page, "scrubPosition", "reduced-scrub", []);
  k.check("scrub: holds the poster frame", sc.frame === 0);
}
