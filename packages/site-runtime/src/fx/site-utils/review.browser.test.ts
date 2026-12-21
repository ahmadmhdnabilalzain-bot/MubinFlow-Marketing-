// Review of capc-site-utils: bugs found on a read of the code, each
// proved on real Chromium first (the test failed), then fixed.
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch } from "../../../tests/serve";

let browser: Browser, js = "";
beforeAll(async () => {
  js = (await build({
    entryPoints: [new URL("./index.ts", import.meta.url).pathname],
    bundle: true, format: "iife", globalName: "SU", write: false,
    target: "es2022", platform: "browser", logLevel: "error",
  })).outputFiles[0]!.text;
  browser = await launch();
}, 120000);
afterAll(async () => { await browser.close(); });

const ENV = { reducedMotion: true, coarsePointer: false, saveData: false,
  webgl: false, lowMemory: false, width: 1000, dpr: 1 };
type W = { SU: typeof import("./index") };

async function open(body: string, dir = "ltr"): Promise<Page> {
  const page = await browser.newPage({
    viewport: { width: 1000, height: 600 } });
  page.on("pageerror", (e) => { throw e; });
  await page.setContent(`<!doctype html><html dir="${dir}"><meta charset=utf-8>`
    + `<body style="margin:0">${body}</body></html>`);
  await page.addScriptTag({ content: js });
  return page;
}
const TALL = '<div style="height:3000px"></div>';

describe("progress bar", () => {
  it("fills from the right on a right-to-left page by default", async () => {
    const p = await open(TALL, "rtl");
    const o = await p.evaluate((env) => {
      const m = (window as never as W).SU.mountProgress(document,
        env as never);
      return getComputedStyle(m.el).transformOrigin;
    }, ENV);
    expect(parseFloat(o)).toBeGreaterThan(400); // x of the right edge
    await p.close();
  });
});

describe("hide-on-scroll header", () => {
  const HEADER = '<header id="h" style="height:60px">Dubai</header>' + TALL;
  it("hides on a slow scroll made of small steps", async () => {
    const p = await open(HEADER);
    const hid = await p.evaluate(async (env) => {
      const m = (window as never as W).SU.mountHide(
        document.getElementById("h")!, env as never);
      const frame = () => new Promise((r) => requestAnimationFrame(r));
      for (let y = 0; y <= 400; y += 3) { scrollTo(0, y); await frame(); }
      await frame();
      return m.hidden();
    }, ENV);
    expect(hid).toBe(true);
    await p.close();
  });
  it("leaves a header the stylesheet already fixed as it is", async () => {
    const p = await open('<style>#h{position:fixed;top:0;left:0;right:0;'
      + 'height:60px}</style><header id="h">Dubai</header>' + TALL);
    const r = await p.evaluate((env) => {
      const h = document.getElementById("h")!;
      const m = (window as never as W).SU.mountHide(h, env as never);
      const during = getComputedStyle(h).position;
      m.dispose();
      return { during, inline: h.style.position + h.style.top };
    }, ENV);
    expect(r).toEqual({ during: "fixed", inline: "" });
    await p.close();
  });
  it("takes back the sticky position it set when it is disposed", async () => {
    const p = await open('<header id="h">Dubai</header>' + TALL);
    const r = await p.evaluate((env) => {
      const h = document.getElementById("h")!;
      const m = (window as never as W).SU.mountHide(h, env as never);
      const during = h.style.position;
      m.dispose();
      return { during, after: h.style.position + h.style.top };
    }, ENV);
    expect(r).toEqual({ during: "sticky", after: "" });
    await p.close();
  });
});

describe("share button", () => {
  it("keeps the keyboard focus on the button after a copy", async () => {
    const p = await open('<button id="b">Share</button>');
    const r = await p.evaluate(() => {
      const b = document.getElementById("b")!;
      b.focus();
      const ok = (window as never as W).SU.shareEnvOf(window).execCopy!("x");
      return { ok, on: document.activeElement === b };
    });
    expect(r.on).toBe(true);
    await p.close();
  });
  it("opens one share sheet however fast it is clicked", async () => {
    const p = await open('<button id="b">Share</button>');
    const n = await p.evaluate(async () => {
      let calls = 0;
      Object.defineProperty(navigator, "share", { configurable: true,
        value: () => {
          calls++;
          return new Promise((r) => setTimeout(r, 80));
        } });
      const b = document.getElementById("b")!;
      (window as never as W).SU.mountShare(b, () => ({ url: "https://x.ae/" }));
      b.click(); b.click(); b.click();
      await new Promise((r) => setTimeout(r, 200));
      return calls;
    });
    expect(n).toBe(1);
    await p.close();
  });
});

describe("keyboard shortcuts", () => {
  it("work on an Arabic keyboard layout, by the physical key", () => {
    const S = (k: string, code: string, extra = {}) => ({ key: k, code,
      ctrlKey: false, metaKey: false, altKey: false, isComposing: false,
      target: null, shiftKey: false, ...extra });
    return import("./keys").then(({ shortcutOf }) => {
      expect(shortcutOf(S("\u062c", "KeyJ"))).toBe("j");
      expect(shortcutOf(S("\u0638", "Slash"))).toBe("/");
      expect(shortcutOf(S("j", "KeyJ"))).toBe("j");
      // A typed Arabic letter that is not on a letter key stays itself.
      expect(shortcutOf(S("\u0621", "Backquote"))).toBe("\u0621");
    });
  });
  it("stay quiet while typing in an input inside a shadow root", async () => {
    const p = await open('<div id="host"></div>');
    await p.evaluate(() => {
      const root = document.getElementById("host")!
        .attachShadow({ mode: "open" });
      root.innerHTML = '<input id="i">';
      (window as unknown as { hits: number }).hits = 0;
      (window as never as W).SU.mountShortcuts(document,
        { j: () => { (window as unknown as { hits: number }).hits++; } });
      (root.getElementById("i") as HTMLInputElement).focus();
    });
    await p.keyboard.press("j");
    expect(await p.evaluate(() => (window as unknown as
      { hits: number }).hits)).toBe(0);
    await p.keyboard.press("Escape");
    await p.close();
  });
  it("stay quiet in a custom search box or combobox", async () => {
    const p = await open('<div id="s" role="searchbox" tabindex="0"></div>'
      + '<div id="c" role="combobox" tabindex="0"></div>');
    await p.evaluate(() => {
      (window as unknown as { hits: number }).hits = 0;
      (window as never as W).SU.mountShortcuts(document,
        { j: () => { (window as unknown as { hits: number }).hits++; } });
    });
    for (const id of ["s", "c"]) {
      await p.evaluate((i) => document.getElementById(i)!.focus(), id);
      await p.keyboard.press("j");
    }
    expect(await p.evaluate(() => (window as unknown as
      { hits: number }).hits)).toBe(0);
    await p.close();
  });
});

describe("squircle clip", () => {
  it("is cut for the box's own size, not a scaled view of it", async () => {
    const p = await open('<div id="c" style="width:300px;height:200px;'
      + 'transform:scale(.5)"></div>');
    const r = await p.evaluate(async () => {
      const c = document.getElementById("c")!;
      (window as never as W).SU.mountSquircle(c, { radius: 30 });
      await new Promise((r) => setTimeout(r, 100));
      const xs = [...c.style.clipPath.matchAll(/([\d.]+)px [\d.]+px/g)]
        .map((m) => parseFloat(m[1]!));
      return Math.max(...xs);
    });
    expect(r).toBeGreaterThan(299);
    await p.close();
  });
  it("gives a real polygon for zero steps or a zero exponent", async () => {
    const { squirclePath } = await import("./squircle");
    expect(squirclePath(100, 60, { steps: 0 })).not.toContain("NaN");
    expect(squirclePath(100, 60, { n: 0 })).not.toContain("NaN");
  });
});
