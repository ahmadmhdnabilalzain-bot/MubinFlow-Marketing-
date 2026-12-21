import { createServer, type Server } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch } from "./serve";
import { renderTone } from "../src/web-b/audio";
import { clientGroupShown, clientLine }
  from "../../../org/client-arabic/lines";

// Set PROOF_DIR to also file the numbers and the pictures.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};
let server: Server, url = "", browser: Browser, js = "";
const hits: string[] = [];

// A made 16-bit mono WAV (8 kHz, 250 ms) the page lists as a file cue.
function wav(): Buffer {
  const pcm = renderTone({ freq: 440, ms: 250, wave: "sine", gain: 0.3 },
    8000);
  const b = Buffer.alloc(44 + pcm.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + pcm.length * 2, 4);
  b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24);
  b.writeUInt32LE(16000, 28); b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34); b.write("data", 36);
  b.writeUInt32LE(pcm.length * 2, 40);
  pcm.forEach((v, i) => b.writeInt16LE(Math.round(v * 32767), 44 + i * 2));
  return b;
}
const page = (ar: boolean): string => `<!doctype html><html lang="${ar ?
  "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}"><meta charset="utf-8">` +
  '<body style="margin:0;block-size:900vh;font:20px system-ui">' +
  `<h1>${ar ? "منتجع نخلة جميرا" : "Palm Jumeirah retreat"}</h1>` +
  '<div class="card" style="margin:40px;padding:40px;border:1px solid">' +
  'Villa tour</div><button class="buy" style="margin:40px">Book</button>' +
  '<script type="module" src="/main.js"></script>';

beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./web-b-audio-entry.ts", import.meta.url)
      .pathname], bundle: true, format: "esm", write: false,
    target: "es2022", platform: "browser", logLevel: "error" });
  js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0]!;
    hits.push(path);
    if (path === "/main.js") res.writeHead(200, { "content-type":
      "text/javascript" }).end(js);
    else if (path === "/s/made.wav") res.writeHead(200, { "content-type":
      "audio/wav" }).end(wav());
    else if (path === "/s/broken.wav") res.writeHead(200, { "content-type":
      "audio/wav" }).end(Buffer.alloc(4044, 9));
    else res.writeHead(200, { "content-type": "text/html" })
      .end(page(/lang=ar/.test(req.url ?? "")));
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
});
afterAll(async () => {
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, "numbers.json"),
      JSON.stringify(proof, null, 2) + "\n");
  }
  await browser.close(); server.close();
});

async function open(query = "", reduced = false): Promise<Page> {
  const ctx = await browser.newContext({ viewport: { width: 1280,
    height: 800 }, ...(reduced ? { reducedMotion: "reduce" as const } : {}) });
  const p = await ctx.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  (p as unknown as { errors: string[] }).errors = errors;
  await p.goto(`${url}/?${query}`);
  await p.waitForFunction(() => "__ready" in window);
  return p;
}
type W = { __h: { report(): { played: number; bed: string; failed:
  { id: string; why: string }[]; loaded: string[] }; nodes(): unknown };
  __edges: string[]; __starts: { loop: boolean; seconds: number;
  at: number }[]; __gain: [number, number][]; __contexts(): number };
const rd = <T>(p: Page, f: (w: W) => T): Promise<T> =>
  p.evaluate((src) => new Function("w", `return (${src})(w)`)(window),
    f.toString()) as Promise<T>;
const played = (p: Page) => rd(p, (w) => w.__h.report().played);

describe("silent until the toggle", () => {
  it("builds no context and fetches no file before it is pressed",
    async () => {
      hits.length = 0;
      const p = await open();
      await p.hover(".card");
      await p.click("button.buy");
      await p.mouse.wheel(0, 3000);
      await p.waitForTimeout(400);
      const before = { contexts: await rd(p, (w) => w.__contexts()),
        files: hits.filter((h) => h.startsWith("/s/")).length,
        played: await played(p), starts: await rd(p, (w) => w.__starts
          .length) };
      proof["before-toggle"] = before;
      expect(before).toEqual({ contexts: 0, files: 0, played: 0,
        starts: 0 });
      await p.context().close();
    });
});

describe("cues on hover, click and scroll chapters", () => {
  it("three code-made cues and a file cue play; the graph is read back",
    async () => {
      hits.length = 0;
      const p = await open();
      await p.click(".mf-audio");
      await p.waitForFunction(() => (window as unknown as W).__h.report()
        .bed === "playing");
      const state = await p.evaluate(() => {
        const g = (window as unknown as W).__h.nodes() as {
          ctx: AudioContext };
        return { state: g.ctx.state, rate: g.ctx.sampleRate };
      });
      expect(state.state).toBe("running");
      expect(hits.filter((h) => h.startsWith("/s/"))).toEqual(
        ["/s/made.wav"]);
      await p.waitForTimeout(700);                // let the bed settle
      await p.hover(".card");                     // hover cue
      await p.waitForTimeout(150);
      await p.click("button.buy");                // click cue
      await p.waitForTimeout(150);
      await p.evaluate(() => scrollTo(0, document.documentElement
        .scrollHeight * 0.5));                    // enter chapter "proof"
      await p.waitForFunction(() => (window as unknown as W).__h.report()
        .played >= 3);
      await p.evaluate(() => scrollTo(0, document.documentElement
        .scrollHeight));                          // enter "close": file
      await p.waitForFunction(() => (window as unknown as W).__h.report()
        .played >= 4);
      await p.waitForTimeout(1500);               // the bed comes back up
      const r = await rd(p, (w) => w.__h.report());
      const starts = await rd(p, (w) => w.__starts);
      const edges = await rd(p, (w) => [...new Set(w.__edges)]);
      const gain = await rd(p, (w) => w.__gain);
      const rest = gain[gain.length - 1]![1];
      const low = Math.min(...gain.filter((g) => g[1] > 0).map((g) => g[1]));
      proof["events"] = { context: state, report: r, starts, edges,
        bed: { rest, low, samples: gain.length } };
      if (PROOF) await p.screenshot({ path: join(PROOF, "toggle-en.png") });
      expect(r.played).toBe(4);
      expect(r.failed).toEqual([]);
      expect(r.loaded.sort()).toEqual(["bed", "chapter", "click", "file",
        "hover"]);
      expect(starts.filter((s) => s.loop)).toHaveLength(1);   // the bed
      expect(starts.filter((s) => !s.loop)).toHaveLength(4);  // the cues
      expect(starts.find((s) => s.loop)!.seconds).toBeCloseTo(4, 1);
      expect(edges).toEqual(expect.arrayContaining([
        "AudioBufferSourceNode > GainNode", "GainNode > GainNode",
        "GainNode > AudioDestinationNode"]));
      expect(rest).toBeCloseTo(0.22, 1);          // back at rest
      expect(low).toBeLessThan(rest * 0.6);       // it ducked under a cue
      await p.context().close();
    });
  it("a second press stops the bed and silences the cues", async () => {
    const p = await open();
    await p.click(".mf-audio");
    await p.waitForFunction(() => (window as unknown as W).__h.report()
      .bed === "playing");
    await p.click(".mf-audio");
    await p.hover(".card");
    await p.waitForTimeout(300);
    const r = await rd(p, (w) => w.__h.report());
    proof["toggled-off"] = r;
    expect(r.bed).toBe("off");
    expect(r.played).toBe(0);
    await p.context().close();
  });
});

describe("a file that will not decode", () => {
  it("leaves that sound silent and the page unharmed", async () => {
    const p = await open("mode=broken");
    await p.click(".mf-audio");
    await p.waitForFunction(() => (window as unknown as W).__h.report()
      .loaded.length > 0);
    await p.evaluate(() => scrollTo(0, document.documentElement
      .scrollHeight));
    await p.waitForTimeout(500);
    const r = await rd(p, (w) => w.__h.report());
    proof["decode-failure"] = { report: r,
      pageErrors: (p as unknown as { errors: string[] }).errors };
    expect(r.failed.map((f) => f.id)).toEqual(["file"]);
    expect(r.played).toBe(0);                   // "file" never sounded
    expect(await p.locator("h1").isVisible()).toBe(true);
    expect((p as unknown as { errors: string[] }).errors).toEqual([]);
    await p.context().close();
  });
});

describe("reduced motion and Arabic", () => {
  it("reduced motion: no bed and no hover cue; a click still sounds",
    async () => {
      const p = await open("", true);
      await p.click(".mf-audio");
      await p.waitForFunction(() => (window as unknown as W).__h.report()
        .loaded.length > 0);
      await p.hover(".card");
      await p.evaluate(() => scrollTo(0, document.documentElement
        .scrollHeight * 0.5));
      await p.waitForTimeout(400);
      expect(await played(p)).toBe(0);
      await p.click("button.buy");
      await p.waitForTimeout(200);
      const r = await rd(p, (w) => w.__h.report());
      proof["reduced"] = r;
      expect(r.bed).toBe("none");
      expect(r.played).toBe(1);
      await p.context().close();
    });
  it("Arabic: the toggle sits at the start corner in Arabic words",
    async () => {
      const p = await open("lang=ar");
      const m = await p.evaluate(() => {
        const b = document.querySelector(".mf-audio") as HTMLElement;
        const r = b.getBoundingClientRect();
        return { dir: b.dir, text: b.textContent, left: r.left,
          right: innerWidth - r.right, pressed: b.getAttribute(
            "aria-pressed") };
      });
      proof["arabic"] = m;
      if (PROOF) await p.screenshot({ path: join(PROOF, "toggle-ar.png") });
      const shown = clientGroupShown("site-words.sound-on");
      expect(m.dir).toBe(shown ? "rtl" : "ltr");
      expect(m.text).toBe(clientLine("site-words.sound-off").ar);
      if (shown) {
        expect(m.left).toBeLessThan(40);          // mirrored to the left
        expect(m.right).toBeGreaterThan(1000);
      } else {
        expect(m.right).toBeLessThan(40);         // English: the end corner
      }
      expect(m.pressed).toBe("false");
      await p.context().close();
    });
});
