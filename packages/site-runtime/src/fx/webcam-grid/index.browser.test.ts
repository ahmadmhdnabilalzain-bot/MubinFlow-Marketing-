import { createServer, type Server } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { chromium, type Browser, type BrowserContext, type Page }
  from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "../../../../site-look/src/chromium";
import { clientGroupShown, clientLine }
  from "../../../../../org/client-arabic/lines";

// Set PROOF_DIR to also file the numbers and the pictures.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};
const HTML = readFileSync(new URL(
  "../../../../../lab/cap-map/web-c/webcam-grid/index.html",
  import.meta.url), "utf8");

// Counts every way a picture could leave or be kept, and every camera
// call, before the page script runs. `real` keeps the true behaviour.
const SPY = `
window.__spy = { gum: 0, bad: [], tracks: [] };
const bad = (n) => window.__spy.bad.push(n);
const gum = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
navigator.mediaDevices.getUserMedia = async (c) => {
  window.__spy.gum++;
  if (window.__fail) throw Object.assign(new Error("x"),
    { name: window.__fail });
  const s = await gum(c);
  window.__spy.tracks.push(...s.getTracks());
  return s;
};
const wrap = (o, k, n) => { const f = o[k]; o[k] = function (...a) {
  bad(n); return f.apply(this, a); }; };
wrap(window, "fetch", "fetch"); wrap(navigator, "sendBeacon", "beacon");
wrap(XMLHttpRequest.prototype, "send", "xhr");
wrap(HTMLCanvasElement.prototype, "toDataURL", "toDataURL");
wrap(HTMLCanvasElement.prototype, "toBlob", "toBlob");
wrap(Storage.prototype, "setItem", "storage");
wrap(indexedDB, "open", "indexedDB");
window.WebSocket = function () { bad("websocket"); };
window.MediaRecorder = function () { bad("MediaRecorder"); };
const cd = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
Object.defineProperty(document, "cookie", { get() { return cd.get.call(this); },
  set(v) { bad("cookie"); } });
`;

let server: Server, url = "", granted: Browser, plain: Browser;
const requests: string[] = [];
const args = (ui: boolean) => ["--no-sandbox",
  "--use-fake-device-for-media-stream",
  ...(ui ? ["--use-fake-ui-for-media-stream"] : [])];
const launchWith = (ui: boolean) => chromium.launch({
  ...(findChromium() ? { executablePath: findChromium()! } : {}),
  args: args(ui) });

beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./page-entry.ts", import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error" });
  const js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0]!;
    requests.push(path);
    if (path === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else if (path === "/") {
      res.writeHead(200, { "content-type": "text/html" }).end(HTML);
    } else res.writeHead(404).end();
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  granted = await launchWith(true);
  plain = await launchWith(false);
});
afterAll(async () => {
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, "numbers.json"),
      JSON.stringify(proof, null, 2) + "\n");
  }
  await granted.close(); await plain.close(); server.close();
});

interface Opts { w?: number; lang?: string; reduce?: boolean;
  fail?: string; browser?: Browser }
async function open(o: Opts = {}): Promise<{ c: BrowserContext; p: Page }> {
  const c = await (o.browser ?? granted).newContext({
    viewport: { width: o.w ?? 1440, height: 900 },
    reducedMotion: o.reduce ? "reduce" : "no-preference" });
  const p = await c.newPage();
  p.on("pageerror", (e) => { throw e; });
  await p.addInitScript(SPY);
  if (o.fail) await p.addInitScript(`window.__fail=${JSON.stringify(o.fail)}`);
  await p.goto(`${url}/?lang=${o.lang ?? "en"}`);
  await p.waitForFunction(() => "__wcg" in window);
  return { c, p };
}
const spy = (p: Page) => p.evaluate(() => {
  const s = (window as never as { __spy: { gum: number; bad: string[];
    tracks: { readyState: string }[] } }).__spy;
  return { gum: s.gum, bad: s.bad.slice(),
    tracks: s.tracks.map((t) => t.readyState) };
});
const w = (p: Page) => p.evaluate(() => {
  const g = (window as never as { __wcg: { hash(): number;
    state(): string; frames(): number } }).__wcg;
  return { hash: g.hash(), state: g.state(), frames: g.frames() };
});
const shot = async (p: Page, name: string) => {
  if (!PROOF) return;
  mkdirSync(PROOF, { recursive: true });
  writeFileSync(join(PROOF, name), await p.locator(".wcg").screenshot());
};
const press = (p: Page) => p.locator(".wcg__btn").click();
const status = (p: Page) => p.locator(".wcg__status").textContent();

describe("before any press", () => {
  it("makes no camera call and shows the still picture", async () => {
    const { c, p } = await open();
    await p.waitForTimeout(1500);
    const s = await spy(p), g = await w(p);
    expect(s.gum).toBe(0);
    expect(s.tracks).toEqual([]);
    expect(g.state).toBe("idle");
    expect(g.frames).toBe(0);
    expect(await status(p)).toContain("The camera is off");
    await shot(p, "1-still-1440.png");
    proof["before_press"] = { cameraCalls: s.gum, ...g };
    await c.close();
  });
});

describe("allowed", () => {
  it("starts on the press, draws live frames, sends nothing", async () => {
    const { c, p } = await open();
    const before = (await w(p)).hash;
    await press(p);
    await p.waitForFunction(() => (window as never as { __wcg: {
      frames(): number } }).__wcg.frames() > 5);
    const a = await w(p);
    await shot(p, "2-live-a-1440.png");
    await p.waitForTimeout(700);
    const b = await w(p);
    await shot(p, "2-live-b-1440.png");
    const s = await spy(p);
    expect(s.gum).toBe(1);
    expect(a.state).toBe("live");
    expect(a.hash).not.toBe(before);
    expect(b.hash).not.toBe(a.hash);
    expect(s.bad).toEqual([]);
    const own = (r: string) => !["/", "/main.js", "/favicon.ico"].includes(r);
    expect(requests.filter(own)).toEqual([]);
    expect(await p.locator(".wcg__btn").textContent()).toBe("Turn off camera");
    proof["allowed"] = { cameraCalls: s.gum, frames: b.frames,
      leakCalls: s.bad, requests: [...new Set(requests)] };
    await c.close();
  });
  it("works on a 375 wide phone without sideways scroll", async () => {
    const { c, p } = await open({ w: 375 });
    await press(p);
    await p.waitForFunction(() => (window as never as { __wcg: {
      frames(): number } }).__wcg.frames() > 3);
    await shot(p, "3-live-375.png");
    const over = await p.evaluate(() =>
      document.documentElement.scrollWidth - innerWidth);
    const h = (await p.locator(".wcg__btn").boundingBox())!.height;
    expect(over).toBeLessThanOrEqual(0);
    expect(h).toBeGreaterThanOrEqual(44);
    proof["phone"] = { overflowPx: over, buttonHeight: h };
    await c.close();
  });
  it("shows Arabic right to left", async () => {
    const { c, p } = await open({ lang: "ar" });
    // lang and dir follow whether the words are shown in Arabic (4me)
    expect(await p.locator(".wcg").getAttribute("dir")).toBe(
      clientGroupShown("fx-webcam.on") ? "rtl" : "ltr");
    expect(await p.locator(".wcg__btn").textContent()).toBe(
      clientLine("fx-webcam.on").ar);
    await press(p);
    await p.waitForFunction(() => (window as never as { __wcg: {
      frames(): number } }).__wcg.frames() > 3);
    await shot(p, "4-live-ar-1440.png");
    expect(await w(p).then((g) => g.state)).toBe("live");
    await c.close();
  });
});

describe("leaving stops the camera", () => {
  const ended = async (p: Page) => (await spy(p)).tracks;
  async function live() {
    const o = await open();
    await press(o.p);
    await o.p.waitForFunction(() => (window as never as { __wcg: {
      frames(): number } }).__wcg.frames() > 2);
    expect(await ended(o.p)).toEqual(["live"]);
    return o;
  }
  it("turn-off button", async () => {
    const { c, p } = await live();
    await press(p);
    expect(await ended(p)).toEqual(["ended"]);
    expect((await w(p)).state).toBe("idle");
    await c.close();
  });
  it("leaving the page", async () => {
    const { c, p } = await live();
    await p.evaluate(() => dispatchEvent(new Event("pagehide")));
    expect(await ended(p)).toEqual(["ended"]);
    expect((await w(p)).state).toBe("idle");
    await c.close();
  });
  it("hiding the tab", async () => {
    const { c, p } = await live();
    await p.evaluate(() => {
      Object.defineProperty(document, "hidden", { value: true,
        configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(await ended(p)).toEqual(["ended"]);
    await c.close();
  });
});

describe("not allowed", () => {
  it("a real browser refusal shows the still picture", async () => {
    const { c, p } = await open({ browser: plain });
    const still = (await w(p)).hash;
    await press(p);
    await p.waitForFunction(() => (window as never as { __wcg: {
      state(): string } }).__wcg.state() === "denied");
    const g = await w(p), s = await spy(p);
    expect(g.hash).toBe(still);
    expect(g.frames).toBe(0);
    expect(s.gum).toBe(1);
    expect(await status(p)).toContain("was not allowed");
    await shot(p, "5-denied-1440.png");
    proof["denied"] = { cameraCalls: s.gum, samePictureAsBefore: true,
      state: g.state };
    await c.close();
  });
  it("no camera on the device shows the still picture", async () => {
    const { c, p } = await open({ fail: "NotFoundError" });
    const still = (await w(p)).hash;
    await press(p);
    await p.waitForFunction(() => (window as never as { __wcg: {
      state(): string } }).__wcg.state() === "unavailable");
    expect((await w(p)).hash).toBe(still);
    expect(await status(p)).toContain("No camera is available");
    await c.close();
  });
});

describe("reduced motion", () => {
  it("takes one picture, stops the camera, no loop", async () => {
    const { c, p } = await open({ reduce: true });
    const still = (await w(p)).hash;
    await press(p);
    await p.waitForFunction(() => (window as never as { __wcg: {
      state(): string } }).__wcg.state() === "snapshot");
    await p.waitForTimeout(600);
    const g = await w(p), s = await spy(p);
    expect(g.frames).toBe(1);
    expect(g.hash).not.toBe(still);
    expect(s.tracks).toEqual(["ended"]);
    expect(await p.locator(".wcg__btn").textContent()).toBe("Take another");
    await shot(p, "6-reduced-motion-1440.png");
    await press(p);
    await p.waitForFunction(() => (window as never as { __wcg: {
      frames(): number } }).__wcg.frames() === 2);
    expect((await spy(p)).gum).toBe(2);
    proof["reduced_motion"] = { frames: g.frames, tracks: s.tracks };
    await c.close();
  });
});
