import { createServer, type Server } from "node:http";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, BrowserContext, Page } from "playwright-core";
import { launch } from "./serve";
import { makeGlb } from "../scripts/make-glb";
import { clientLine } from "../../../org/client-arabic/lines";

// Set PROOF_DIR to also file the numbers and the pictures.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) " +
  "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 " +
  "Safari/604.1";
const PIXEL = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
// A stand-in for a made USDZ file: the test reads the address, not the
// contents, because Quick Look cannot run in this container.
const USDZ = Buffer.from("PK stand-in usdz, not a real model");
const POSTER = '<svg xmlns="http://www.w3.org/2000/svg" width="640" ' +
  'height="400"><rect width="640" height="400" fill="#c9a24b"/>' +
  '<text x="320" y="210" font-size="40" text-anchor="middle" ' +
  'fill="#10141c">Sofa poster</text></svg>';

// model-viewer 4.4.0 (Apache-2.0) is fetched once from the npm
// registry into a cache folder and served from the test server, as a
// site would host it. It is not kept in the repository.
function viewerFile(): string {
  const dir = join(tmpdir(), "mf-model-viewer-4.4.0");
  const f = join(dir, "package/dist/model-viewer.min.js");
  if (existsSync(f)) return f;
  mkdirSync(dir, { recursive: true });
  execFileSync("npm", ["pack", "@google/model-viewer@4.4.0",
    "--pack-destination", dir], { cwd: dir, stdio: "pipe" });
  execFileSync("tar", ["xzf", join(dir, "google-model-viewer-4.4.0.tgz"),
    "-C", dir, "package/dist/model-viewer.min.js"]);
  return f;
}

let server: Server, url = "", browser: Browser, js = "", viewer = "";
const hits: string[] = [];

beforeAll(async () => {
  viewer = readFileSync(viewerFile(), "utf8");
  const out = await build({
    entryPoints: [new URL("./web-b-ar-entry.ts", import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  js = out.outputFiles[0]!.text;
  const glb = makeGlb();
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0]!;
    hits.push(path);
    const ar = /lang=ar/.test(req.url ?? "");
    const send = (t: string, b: string | Buffer) =>
      res.writeHead(200, { "content-type": t }).end(b);
    if (path === "/main.js") send("text/javascript", js);
    else if (path === "/vendor/model-viewer.min.js")
      send("text/javascript", viewer);
    else if (path === "/sofa.glb") send("model/gltf-binary", glb);
    else if (path === "/sofa.usdz") send("model/vnd.usdz+zip", USDZ);
    else if (path === "/sofa.svg") send("image/svg+xml", POSTER);
    else if (path === "/") send("text/html", `<!doctype html><html lang="${
      ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}"><meta charset="utf-8">` +
      '<body style="margin:0"><div id="host" style="width:640px;' +
      'height:400px;margin:20px"></div><script type="module" ' +
      'src="/main.js"></script>');
    else res.writeHead(404).end();
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
});
afterAll(async () => {
  await browser?.close(); server?.close();
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, "numbers.json"), JSON.stringify(proof, null, 1));
  }
});

// A page whose first script says the device can do Quick Look, which
// the browser here cannot, and records any link the viewer presses.
const IOS_PATCH = `
const sup = DOMTokenList.prototype.supports;
DOMTokenList.prototype.supports = function (t) {
  return t === "ar" ? true : sup.call(this, t); };
window.__pressed = [];
HTMLAnchorElement.prototype.click = function () {
  window.__pressed.push({ rel: this.getAttribute("rel"),
    href: this.getAttribute("href") }); };`;

async function open(ctx: BrowserContext, qs = ""): Promise<Page> {
  const p = await ctx.newPage();
  await p.goto(`${url}/?${qs}`);
  await p.waitForFunction(() => (window as unknown as Record<string,
    unknown>)["__ready"] === true);
  return p;
}
const settled = (p: Page, ms = 12000) => p.waitForFunction(() =>
  (window as unknown as Record<string, unknown>)["__settled"] !== undefined,
  undefined, { timeout: ms });

interface Snap {
  form: string; state: string; modes: string[]; defined: boolean;
  tag: boolean; attrs: Record<string, string | null>; loaded: boolean;
  canAr: boolean | null; btn: { shown: boolean; text: string; left: number;
    right: number } | null; note: string; host: { left: number;
    right: number }; floor: string; pressed: unknown[];
}
const snap = (p: Page): Promise<Snap> => p.evaluate(() => {
  const w = window as unknown as Record<string, unknown>;
  const h = w["__h"] as { form: string; plan: { modes: string[] };
    state(): string };
  const mv = document.querySelector("model-viewer") as (HTMLElement & {
    loaded?: boolean; canActivateAR?: boolean }) | null;
  const b = document.querySelector(".mf-ar__btn") as HTMLElement | null;
  const r = (e: Element) => e.getBoundingClientRect();
  const floor = document.querySelector(".mf-ar__floor, .mf-ar__still img") as
    HTMLElement | null;
  return {
    form: h.form, state: h.state(), modes: h.plan.modes,
    defined: !!customElements.get("model-viewer"), tag: !!mv,
    attrs: Object.fromEntries(["ar", "ar-modes", "ios-src", "poster",
      "ar-scale", "alt"].map((k) => [k, mv ? mv.getAttribute(k) : null])),
    loaded: mv?.loaded === true, canAr: mv ? mv.canActivateAR ?? null : null,
    btn: b ? { shown: !b.hidden && r(b).width > 0 && getComputedStyle(b)
      .display !== "none", text: b.textContent ?? "", left: r(b).left,
      right: r(b).right } : null,
    note: document.querySelector(".mf-ar__note")?.textContent ?? "",
    host: { left: r(document.getElementById("host")!).left,
      right: r(document.getElementById("host")!).right },
    floor: floor ? getComputedStyle(floor).visibility : "none",
    pressed: (w["__pressed"] as unknown[]) ?? [],
  };
});
const shot = async (p: Page, name: string) => {
  if (PROOF) { mkdirSync(PROOF, { recursive: true });
    await p.screenshot({ path: join(PROOF, name), clip: { x: 0, y: 0,
      width: 700, height: 470 } }); }
};

describe("web-b ar in Chromium", () => {
  it("desktop: the viewer upgrades, the poster is set, no AR button",
    async () => {
      const ctx = await browser.newContext({ viewport: { width: 700,
        height: 470 } });
      const p = await open(ctx);
      await settled(p);
      const s = await snap(p);
      proof["desktop-en"] = s;
      expect(s.defined).toBe(true);
      expect(s.loaded).toBe(true);
      expect(s.state).toBe("viewing");
      expect(s.attrs["poster"]).toBe("/sofa.svg");
      expect(s.attrs["ar"]).toBeNull();
      expect(s.canAr).toBe(false);
      expect(s.btn?.shown).toBe(false);
      expect(s.note).toBe("Drag to turn the model");
      expect(/\bAR\b|your space/i.test(s.note)).toBe(false);
      await shot(p, "desktop-en.png");
      await ctx.close();
    });

  it("Android: Scene Viewer is planned and the button shows", async () => {
    const ctx = await browser.newContext({ userAgent: PIXEL, hasTouch: true,
      isMobile: true, viewport: { width: 700, height: 470 } });
    const p = await open(ctx);
    await settled(p);
    const s = await snap(p);
    proof["android-en"] = s;
    expect(s.modes).toEqual(["scene-viewer"]);
    expect(s.attrs["ar-modes"]).toBe("scene-viewer");
    expect(s.attrs["ar-scale"]).toBe("fixed");
    expect(s.canAr).toBe(true);
    expect(s.state).toBe("ar");
    expect(s.btn).toMatchObject({ shown: true, text: "View in your space" });
    await shot(p, "android-en.png");
    await ctx.close();
  });

  it("iPhone with Quick Look: ios-src is set and the button presses it",
    async () => {
      const ctx = await browser.newContext({ userAgent: IPHONE, hasTouch: true,
        isMobile: true, viewport: { width: 700, height: 470 } });
      await ctx.addInitScript(IOS_PATCH);
      const p = await open(ctx, "usdz=1");
      await settled(p);
      const s = await snap(p);
      expect(s.modes).toEqual(["quick-look"]);
      expect(s.attrs["ar-modes"]).toBe("quick-look");
      expect(s.attrs["ios-src"]).toBe("/sofa.usdz");
      expect(s.canAr).toBe(true);
      expect(s.btn?.shown).toBe(true);
      await p.click(".mf-ar__btn");
      await p.waitForFunction(() => (window as unknown as { __pressed:
        unknown[] }).__pressed.length > 0);
      const after = await snap(p);
      proof["iphone-quicklook"] = { ...s, pressed: after.pressed };
      // The viewer makes the address absolute and, because the scale is
      // fixed, adds the Quick Look flag that stops resizing.
      expect(after.pressed).toHaveLength(1);
      expect(after.pressed[0]).toMatchObject({ rel: "ar",
        href: `${url}/sofa.usdz#allowsContentScaling=0` });
      await shot(p, "iphone-quicklook.png");
      await ctx.close();
    });

  it("iPhone without Quick Look: no AR attribute and no button",
    async () => {
      const ctx = await browser.newContext({ userAgent: IPHONE,
        hasTouch: true, isMobile: true, viewport: { width: 700,
          height: 470 } });
      const p = await open(ctx, "usdz=1");
      await settled(p);
      const s = await snap(p);
      proof["iphone-no-quicklook"] = s;
      expect(s.modes).toEqual([]);
      expect(s.attrs["ar"]).toBeNull();
      expect(s.attrs["ios-src"]).toBeNull();
      expect(s.canAr).toBe(false);
      expect(s.btn?.shown).toBe(false);
      expect(/\bAR\b|your space/i.test(s.note)).toBe(false);
      await ctx.close();
    });

  it("Arabic: right to left, Arabic words, button on the left edge",
    async () => {
      const ctx = await browser.newContext({ userAgent: PIXEL, hasTouch: true,
        isMobile: true, viewport: { width: 700, height: 470 } });
      const p = await open(ctx, "lang=ar");
      await settled(p);
      const s = await snap(p);
      proof["android-ar"] = s;
      expect(await p.evaluate(() => document.querySelector(".mf-ar")!
        .getAttribute("dir"))).toBe("rtl");
      expect(s.btn?.text).toBe(clientLine("site-words.ar-button").ar);
      expect(s.note).toBe(clientLine("site-words.ar-hint").ar);
      expect(s.attrs["alt"]).toBe("كنبة بثلاثة مقاعد");
      // The button sits at the inline end, which is the left in RTL.
      expect(s.btn!.left - s.host.left).toBeLessThan(40);
      expect(s.host.right - s.btn!.right).toBeGreaterThan(300);
      await shot(p, "android-ar.png");
      await ctx.close();
    });

  it("reduced motion: a poster only, the viewer is never fetched",
    async () => {
      const ctx = await browser.newContext({ reducedMotion: "reduce",
        viewport: { width: 700, height: 470 } });
      hits.length = 0;
      const p = await open(ctx);
      await settled(p);
      const s = await snap(p);
      proof["still-desktop"] = { ...s, fetched: [...hits] };
      expect(s.form).toBe("still");
      expect(s.tag).toBe(false);
      expect(hits).not.toContain("/vendor/model-viewer.min.js");
      expect(hits).not.toContain("/sofa.glb");
      expect(hits).toContain("/sofa.svg");
      await shot(p, "still-desktop.png");
      await ctx.close();
    });

  it("reduced motion on an iPhone: the poster is a Quick Look link",
    async () => {
      const ctx = await browser.newContext({ userAgent: IPHONE,
        reducedMotion: "reduce", hasTouch: true, isMobile: true,
        viewport: { width: 700, height: 470 } });
      await ctx.addInitScript(IOS_PATCH);
      const p = await open(ctx, "usdz=1");
      const link = await p.evaluate(() => {
        const a = document.querySelector("a[rel=ar]")!;
        return { href: a.getAttribute("href"), kids: a.children.length,
          kid: a.children[0]?.tagName };
      });
      proof["still-iphone"] = link;
      expect(link).toEqual({ href: "/sofa.usdz", kids: 1, kid: "IMG" });
      await p.click(".mf-ar__btn");
      expect(await p.evaluate(() => (window as unknown as { __pressed:
        unknown[] }).__pressed)).toEqual([{ rel: "ar",
        href: "/sofa.usdz" }]);
      await ctx.close();
    });

  it("a viewer that will not load leaves the poster and says so",
    async () => {
      const ctx = await browser.newContext({ viewport: { width: 700,
        height: 470 } });
      const p = await open(ctx, "viewer=0");
      await settled(p);
      const s = await snap(p);
      proof["viewer-missing"] = s;
      expect(s.state).toBe("failed");
      expect(s.tag).toBe(false);
      expect(s.floor).toBe("visible");
      expect(s.note).toBe("The 3D view could not load");
      expect(/\bAR\b|your space/i.test(s.note)).toBe(false);
      await shot(p, "viewer-missing.png");
      await ctx.close();
    });
});
