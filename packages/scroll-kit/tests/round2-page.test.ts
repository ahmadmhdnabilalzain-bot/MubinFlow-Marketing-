// The first paint, a visitor who asks for less motion while the page is
// open, a browser with no canvas, and an Arabic page's skip link.
import { createRequire } from "node:module";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildPage } from "../src/page";

const req = createRequire(import.meta.url);
const scrub = req("../src/runtime/scrub.cjs");
const { createLoader } = req("../src/runtime/frames.cjs");
afterEach(() => vi.unstubAllGlobals());

const cfg = { maxLive: 6, sets: [{ base: "f/", count: 9, total: 9,
  sectionVh: 400, names: Array.from({ length: 9 }, (_, i) => `${i}`),
  stops: [{ id: "a", start: 0, len: 9, from: 0, to: 8 }] }] };

function rig(canvas2d: boolean) {
  const classes = new Set<string>();
  const on = new Set<string>();
  const images: { onload?: () => void }[] = [];
  vi.stubGlobal("Image", class { onload?: () => void;
    set src(v: string) { if (v) images.push(this); }
    width = 4; height = 4; });
  let calm = false, tell = () => {};
  const style: { height?: string } = {};
  const sec = { style, classList: {
    add: (c: string) => classes.add(c),
    remove: (...c: string[]) => c.forEach((x) => classes.delete(x)) },
    querySelector: () => ({ clientWidth: 9, clientHeight: 9,
      getContext: () => canvas2d ? { drawImage() {} } : null }),
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ top: 0, height: 3000 }) };
  const win = { innerWidth: 390, innerHeight: 800,
    matchMedia: (q: string) => q.includes("reduced-motion")
      ? { get matches() { return calm; },
        addEventListener: (_: string, f: () => void) => { tell = f; } }
      : { matches: false },
    addEventListener: (n: string) => on.add(n),
    removeEventListener: (n: string) => on.delete(n),
    requestAnimationFrame: (f: () => void) => f() };
  scrub.createLoader = createLoader;
  const out = scrub.start(win, { querySelector: () => sec }, cfg);
  return { out, classes, on, images, style,
    less: () => { calm = true; tell(); } };
}

describe("the page script", () => {
  it("keeps the poster up until the first frame is drawn", async () => {
    const r = rig(true);
    expect(r.classes.has("sk-drawn")).toBe(false);
    r.images[0]!.onload!();
    await new Promise((done) => setTimeout(done, 0));
    expect(r.classes.has("sk-drawn")).toBe(true);
  });
  it("goes still when less motion is asked for later", () => {
    const r = rig(true);
    r.less();
    expect([...r.classes]).toEqual(["sk-still"]);
    expect([...r.on]).toEqual([]);
    expect(r.style.height).toBe("");
  });
  it("stays still where there is no canvas to draw on", () => {
    const r = rig(false);
    expect(r.out.mode).toBe("still");
    expect(r.classes.has("sk-live")).toBe(false);
  });
});

const set = { id: "d", manifest: { frames: { count: 2 },
  files: [{ name: "a" }, { name: "b" }] },
  timeline: { total: 2, sectionVh: 200, stops: [] } };
const build = (lang?: string) => buildPage({ title: "t", posterAlt: "p",
  sets: [set as never], ...(lang ? { lang } : {}) });

describe("the built page", () => {
  it("hides the poster only once a frame is on the canvas", () => {
    expect(build()).toContain(".sk-live.sk-drawn .sk-poster{display:none}");
  });
  it("reads right to left with an Arabic skip link in Arabic", () => {
    const html = build("ar-AE");
    expect(html).toContain('dir="rtl"');
    expect(html).toContain(">انتقل إلى المحتوى</a>");
    expect(build()).toContain(">Skip the animation</a>");
  });
});
