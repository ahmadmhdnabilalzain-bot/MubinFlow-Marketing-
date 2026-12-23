// Chromium test: the three effects on the lab page, English and Arabic,
// at 1440 and 375 wide and with reduced motion. With PAPER_FX_PROOF=1 it
// also files the frames and a log under lab/cap-map/web-c/paper-fx/.
import {
  copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import { findChromium } from "../../../../site-look/src/chromium";

const HERE = dirname(fileURLToPath(import.meta.url));
const LAB = join(HERE, "../../../../../lab/cap-map/web-c/paper-fx");
const PROOF = process.env["PAPER_FX_PROOF"] === "1";
// only a proof run writes the tracked lab page; any other run builds
// its copy in a temporary folder
const SITE = PROOF ? LAB : mkdtempSync(join(tmpdir(), "paper-fx-"));
const log: Record<string, unknown> = {};
let browser: Browser;

beforeAll(async () => {
  if (!PROOF) {
    copyFileSync(join(LAB, "index.html"), join(SITE, "index.html"));
  }
  await build({ entryPoints: [join(HERE, "lab-entry.ts")], bundle: true,
    format: "iife", outfile: join(SITE, "paper-fx.js"), logLevel: "silent" });
  const exe = findChromium();
  browser = await chromium.launch(exe ? { executablePath: exe,
    args: ["--no-sandbox"] } : { args: ["--no-sandbox"] });
}, 60000);
afterAll(async () => {
  await browser.close();
  if (PROOF) writeFileSync(join(LAB, "numbers.json"),
    JSON.stringify(log, null, 2) + "\n");
  if (!PROOF) rmSync(SITE, { recursive: true, force: true });
});

async function open(w: number, h: number, reduced = false) {
  const c = await browser.newContext({ viewport: { width: w, height: h },
    reducedMotion: reduced ? "reduce" : "no-preference" });
  const p = await c.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("file://" + join(SITE, "index.html"));
  await p.waitForFunction(() => (window as never as
    { __pfx?: unknown }).__pfx);
  return { c, p, errors };
}
const shot = async (p: Page, name: string) => {
  if (!PROOF) return;
  mkdirSync(join(LAB, "frames"), { recursive: true });
  await p.screenshot({ path: join(LAB, "frames", name + ".png"),
    fullPage: true });
};
const box = async (p: Page, id: string) => {
  await p.locator("#" + id).scrollIntoViewIfNeeded();
  return (await p.locator("#" + id).boundingBox())!;
};
const attr = (p: Page, id: string, a: string) =>
  p.locator("#" + id).getAttribute(a);

/** Drag across `dx` from `fromX` offset, release; return angles seen. */
async function peelDrag(p: Page, id: string, rtl: boolean, steps: number[]) {
  const b = await box(p, id);
  const edgeX = rtl ? b.x + b.width - 8 : b.x + 8;
  const y = b.y + b.height / 2;
  await p.mouse.move(edgeX, y);
  await p.mouse.down();
  const seen: number[] = [];
  for (const d of steps) {
    await p.mouse.move(rtl ? b.x + b.width - d : b.x + d, y, { steps: 3 });
    seen.push(Number(await attr(p, id, "data-peel-angle")));
  }
  await p.mouse.up();
  return { seen, after: Number(await attr(p, id, "data-peel-angle")), b };
}

const SIZES: [number, number][] = [[1440, 900], [375, 667]];

describe.each(SIZES)("at %i x %i, full motion", (w, h) => {
  it("peel: the angle follows the drag and rests at release", async () => {
    const { c, p, errors } = await open(w, h);
    for (const rtl of [false, true]) {
      const id = rtl ? "peel-ar" : "peel-en";
      const r = await peelDrag(p, id, rtl, [20, 50, 90, 110]);
      const want = [20, 50, 90, 110].map((d) => 180 * d / 130);
      r.seen.forEach((a, i) => expect(a).toBeCloseTo(want[i]!, 0));
      expect(r.after).toBe(r.seen[3]);
      log[`peel-${rtl ? "ar" : "en"}-${w}`] = { seen: r.seen,
        after: r.after };
      await shot(p, `peel-${rtl ? "ar" : "en"}-${w}`);
    }
    expect(errors).toEqual([]);
    await c.close();
  });
  it("peel: right to left lifts the right (start) edge", async () => {
    const { c, p } = await open(w, h);
    await peelDrag(p, "peel-ar", true, [80]);
    const clip = (await p.locator("#peel-ar").evaluate((e) =>
      (e as HTMLElement).style.clipPath)).match(/[\d.]+(?=px)/g)!
      .map(Number);
    const xs = clip.filter((_, i) => i % 2 === 0);
    expect(Math.max(...xs)).toBeCloseTo(260 - 80, 1);
    expect(Math.min(...xs)).toBe(0);
    await c.close();
  });
  it("tear: stub drops, stays in its container, edge is torn", async () => {
    const { c, p, errors } = await open(w, h);
    for (const rtl of [false, true]) {
      const id = rtl ? "tear-ar" : "tear-en";
      const b = await box(p, id);
      await p.mouse.move(b.x + 40, b.y + 6);
      await p.mouse.down();
      await p.mouse.move(b.x + 40, b.y + b.height - 6, { steps: 8 });
      await p.mouse.up();
      await p.waitForTimeout(900);
      expect(Number(await attr(p, id, "data-tear"))).toBe(1);
      const out = await outside(p, id);
      log[`tear-${rtl ? "ar" : "en"}-${w}`] = { cardColourOutside: out };
      expect(out).toBe(0);
      await shot(p, `tear-${rtl ? "ar" : "en"}-${w}`);
    }
    expect(errors).toEqual([]);
    await c.close();
  });
  it("tear: let go early and it knits back", async () => {
    const { c, p } = await open(w, h);
    const b = await box(p, "tear-en");
    await p.mouse.move(b.x + 40, b.y + 6);
    await p.mouse.down();
    await p.mouse.move(b.x + 40, b.y + b.height * 0.3, { steps: 5 });
    expect(Number(await attr(p, "tear-en", "data-tear"))).toBeGreaterThan(0.2);
    await p.mouse.up();
    await p.waitForTimeout(900);
    expect(Number(await attr(p, "tear-en", "data-tear"))).toBe(0);
    await c.close();
  });
  it("flip: the keyboard turns the card and back again", async () => {
    const { c, p, errors } = await open(w, h);
    for (const id of ["flip-en", "flip-ar"]) {
      await p.locator("#" + id).focus();
      expect(await attr(p, id, "aria-pressed")).toBe("false");
      await p.keyboard.press("Enter");
      expect(await attr(p, id, "data-face")).toBe("back");
      expect(await attr(p, id, "aria-pressed")).toBe("true");
      const back = p.locator(`#${id} [data-face=back]`);
      expect(await back.getAttribute("inert")).toBeNull();
      expect(await p.locator(`#${id} [data-face=front]`)
        .getAttribute("inert")).not.toBeNull();
      await p.waitForTimeout(800);
      const m = await p.locator(`#${id} [data-flip-inner]`).evaluate(
        (e) => getComputedStyle(e).transform);
      log[`flip-${id}-${w}`] = { transform: m };
      expect(m).toMatch(/^matrix3d\(-1,/);
      await shot(p, `${id}-${w}`);
      await p.keyboard.press(" ");
      expect(await attr(p, id, "data-face")).toBe("front");
      await p.keyboard.press("Enter");
      await p.keyboard.press("Escape");
      expect(await attr(p, id, "data-face")).toBe("front");
    }
    expect(errors).toEqual([]);
    await c.close();
  });
});

describe("reduced motion", () => {
  it("flips with no turning, and the keyboard still works", async () => {
    const { c, p } = await open(375, 667, true);
    await p.locator("#flip-en").focus();
    await p.keyboard.press("Enter");
    expect(await attr(p, "flip-en", "data-face")).toBe("back");
    expect(await p.locator("#flip-en [data-flip-inner]").evaluate((e) =>
      getComputedStyle(e).transform)).toBe("none");
    expect(await p.locator("#flip-en [data-face=front]").evaluate((e) =>
      getComputedStyle(e).display)).toBe("none");
    await shot(p, "flip-en-reduced");
    log["flip-reduced"] = { transform: "none", frontDisplay: "none" };
    await c.close();
  });
  it("peel and tear change at once, with no drag", async () => {
    const { c, p } = await open(375, 667, true);
    await p.locator("#peel-en").click();
    expect(Number(await attr(p, "peel-en", "data-peel-angle"))).toBe(180);
    await shot(p, "peel-en-reduced");
    await p.locator("#tear-en").click();
    expect(Number(await attr(p, "tear-en", "data-tear"))).toBe(1);
    await shot(p, "tear-en-reduced");
    log["peel-tear-reduced"] = { peel: 180, tear: 1 };
    await c.close();
  });
});

/** Count card-coloured pixels outside the container (the stage). */
async function outside(p: Page, id: string): Promise<number> {
  const vp = (await p.locator("#" + id).locator("..").boundingBox())!;
  const sy = await p.evaluate(() => window.scrollY);
  const stage = { ...vp, y: vp.y + sy };
  const pad = 12;
  const clip = { x: Math.max(0, stage.x - pad), y: Math.max(0, stage.y - pad),
    width: stage.width + 2 * pad, height: stage.height + 2 * pad };
  const png = (await p.screenshot({ clip, fullPage: true })).toString("base64");
  const ctxPage = await p.context().newPage();
  const n = await ctxPage.evaluate(async ([b64, st, cl]) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const cv = document.createElement("canvas");
    cv.width = img.width; cv.height = img.height;
    const g = cv.getContext("2d")!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, cv.width, cv.height).data;
    const sx = img.width / cl.width;
    let count = 0;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
      const px = x / sx + cl.x, py = y / sx + cl.y;
      const inside = px >= st.x && px <= st.x + st.width &&
        py >= st.y && py <= st.y + st.height;
      const i = (y * cv.width + x) * 4;
      const cream = Math.abs(d[i]! - 246) < 6 &&
        Math.abs(d[i + 1]! - 230) < 6 && Math.abs(d[i + 2]! - 180) < 6;
      if (!inside && cream) count++;
    }
    return count;
  }, [png, stage, clip] as const);
  await ctxPage.close();
  return n;
}

describe("taking an effect off (review: capc-gl)", () => {
  it("leaves the card's faces and attributes as found", async () => {
    const { c, p, errors } = await open(1440, 900);
    const r = await p.evaluate(() => {
      const w = window as never as { __pfx: { flip: { en: { set(f: string):
        void; dispose(): void } } } };
      const el = document.getElementById("flip-en")!;
      const faces = [...el.querySelectorAll<HTMLElement>("[data-face]")];
      const attrs = ["role", "tabindex", "aria-pressed"]
        .map((a) => el.getAttribute(a));
      w.__pfx.flip.en.set("back");
      w.__pfx.flip.en.dispose();
      return { faces: faces.map((f) => f.hasAttribute("inert") ||
        f.hasAttribute("aria-hidden")), css: faces.map((f) => f.style.cssText),
        attrs, after: ["role", "tabindex", "aria-pressed"]
          .map((a) => el.getAttribute(a)), face: el.dataset["face"] };
    });
    expect(r.faces).toEqual([false, false]);
    expect(r.css.join("")).not.toMatch(/backface|position:\s*absolute/);
    expect(r.after).toEqual([null, null, null]);
    expect(r.face).toBeUndefined();
    expect(errors).toEqual([]);
    await c.close();
  });
});
