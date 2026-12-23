// A packaged film played in Chromium through our own bundle: hls.js
// moves between rungs as the line changes, a phone starts on the low
// rung, native HLS plays, a failed stream leaves the poster, and a
// held film waits for a press. Set PROOF_DIR to file the numbers.
import { createServer, type Server } from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, CDPSession, Page } from "playwright-core";
import { launch } from "./serve";
import { packHls, type HlsManifest } from "../../edit/src/hls-pack";
import type { HlsHandle, RungEvent } from "../src/web-b/hls";
import { clientGroupShown, clientLine }
  from "../../../org/client-arabic/lines";

const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};
const TYPES: Record<string, string> = { ".m3u8":
  "application/vnd.apple.mpegurl", ".m4s": "video/iso.segment", ".mp4":
  "video/mp4", ".jpg": "image/jpeg", ".json": "application/json" };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mf-hls-"));
let server: Server, url = "", browser: Browser, js = "";
let manifest: HlsManifest;
const hits: { t: number; path: string }[] = [];

beforeAll(async () => {
  const { ffmpeg } = await import("../../edit/src/ff");
  const src = path.join(dir, "film.mp4");
  await ffmpeg(["-f", "lavfi", "-i", "testsrc2=s=1280x720:r=30:d=20",
    "-f", "lavfi", "-i", "sine=f=330:d=20", "-c:v", "libx264", "-pix_fmt",
    "yuv420p", "-c:a", "aac", "-shortest", src]);
  const r = await packHls(src, path.join(dir, "film"));
  if (!r.ok) throw new Error(r.reason);
  manifest = r.manifest;
  const out = await build({ entryPoints: [new URL("./web-b-hls-entry.ts",
    import.meta.url).pathname], bundle: true, format: "esm", write: false,
  target: "es2022", platform: "browser", logLevel: "error" });
  js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    const p = (req.url ?? "/").split("?")[0]!;
    if (p === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else if (p.startsWith("/film/")) {
      hits.push({ t: Date.now(), path: p });
      serveFile(path.join(dir, p), req.headers.range, res);
    } else {
      const gap = /gap=(\d+)/.exec(req.url ?? "")?.[1] ?? "0";
      const ar = /lang=ar/.test(req.url ?? "");
      res.writeHead(200, { "content-type": "text/html" }).end(
        `<!doctype html><html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" :
          "ltr"}"><meta charset="utf-8"><body style="margin:0">` +
        `<div style="height:${gap}px"></div><div id="host"></div>` +
        '<script type="module" src="/main.js"></script>');
    }
  });
  await new Promise<void>((r2) => server.listen(0, "127.0.0.1", r2));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
}, 180000);

function serveFile(file: string, range: string | undefined,
  res: import("node:http").ServerResponse) {
  if (!fs.existsSync(file)) { res.writeHead(404).end(); return; }
  const buf = fs.readFileSync(file);
  const type = TYPES[path.extname(file)] ?? "application/octet-stream";
  const m = range ? /bytes=(\d+)-(\d*)/.exec(range) : null;
  if (!m) { res.writeHead(200, { "content-type": type, "accept-ranges":
    "bytes", "content-length": buf.length }).end(buf); return; }
  const a = Number(m[1]), b = m[2] ? Number(m[2]) : buf.length - 1;
  res.writeHead(206, { "content-type": type, "content-range":
    `bytes ${a}-${b}/${buf.length}`, "content-length": b - a + 1 })
    .end(buf.subarray(a, b + 1));
}

afterAll(async () => {
  if (PROOF) {
    fs.mkdirSync(PROOF, { recursive: true });
    fs.writeFileSync(path.join(PROOF, "numbers.json"),
      JSON.stringify(proof, null, 2) + "\n");
    for (const f of ["master.m3u8", "hls.json", "poster.jpg"]) {
      fs.copyFileSync(path.join(dir, "film", f), path.join(PROOF, f));
    }
    for (const r of manifest.rungs) {
      fs.mkdirSync(path.join(PROOF, r.name), { recursive: true });
      fs.copyFileSync(path.join(dir, "film", r.playlist),
        path.join(PROOF, r.playlist));
    }
  }
  await browser.close(); server.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

interface Ctl { cdp: CDPSession; page: Page }
async function open(query: string, o: { phone?: boolean; reduced?: boolean;
  lang?: string } = {}): Promise<Ctl> {
  const ctx = await browser.newContext({
    viewport: o.phone ? { width: 390, height: 780 } :
      { width: 1280, height: 800 },
    ...(o.phone ? { hasTouch: true, isMobile: true } : {}),
    ...(o.reduced ? { reducedMotion: "reduce" as const } : {}) });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  page.on("pageerror", (e) => { throw e; });
  await page.goto(`${url}/?${query}`);
  await page.waitForFunction(() => "__ready" in window);
  return { cdp, page };
}
const line = (c: Ctl, kbps: number) => c.cdp.send(
  "Network.emulateNetworkConditions", { offline: false, latency: 30,
    downloadThroughput: kbps < 0 ? -1 : kbps * 1024, uploadThroughput: -1 });
const rungs = (p: Page) => p.evaluate(() => (window as never as { __log: {
  rungs: unknown[] } }).__log.rungs) as Promise<RungEvent[]>;
const handle = <T>(p: Page, f: (h: HlsHandle) => T) => p.evaluate(
  `(${f.toString()})(window.__h)`) as Promise<T>;
const lastLevel = async (p: Page) => (await rungs(p)).at(-1)?.level ?? -1;
async function until(p: Page, f: () => Promise<boolean>, ms: number) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await f()) return true;
    await p.waitForTimeout(250); }
  return false;
}

describe("hls.js changes rung as the line changes", () => {
  it("climbs on a fast line, drops on a slow one, climbs again",
    async () => {
      hits.length = 0;
      const c = await open("engine=hlsjs&buf=6");
      const p = c.page;
      expect(await handle(p, (h) => h.engine())).toBe("hlsjs");
      expect(await until(p, async () => (await lastLevel(p)) >= 1, 30000))
        .toBe(true);
      const up = await lastLevel(p);
      const clock: number[] = [];
      for (let i = 0; i < 4; i++) {
        await p.waitForTimeout(1000);
        clock.push(await handle(p, (h) => h.video.currentTime));
      }
      proof["hlsjs-clock"] = clock;
      const low = manifest.rungs[0]!.bandwidth;
      await line(c, Math.round(low * 1.15 / 8 / 1024));
      expect(await until(p, async () => (await lastLevel(p)) === 0, 60000))
        .toBe(true);
      await line(c, -1);
      expect(await until(p, async () => (await lastLevel(p)) >= 1, 60000))
        .toBe(true);
      const series = await rungs(p);
      const t = await handle(p, (h) => h.video.getVideoPlaybackQuality()
        .totalVideoFrames);
      proof["hlsjs-video"] = await handle(p, (h) => ({ paused:
        h.video.paused, ready: h.video.readyState, t: h.video.currentTime,
        buffered: Array.from({ length: h.video.buffered.length }, (_, i) =>
          [h.video.buffered.start(i), h.video.buffered.end(i)]),
        err: h.video.error?.message ?? null, state: h.state() }));
      proof["hlsjs-rungs"] = { slowKBps: Math.round(low * 1.15 / 8 / 1024),
        framesShown: t, series: series.map((e) => [e.at, e.level, e.name,
          e.height, e.estimate]) };
      expect(up).toBeGreaterThanOrEqual(1);
      expect(t).toBeGreaterThan(60);     // the film kept playing
      expect(new Set(series.map((e) => e.name)).size).toBeGreaterThanOrEqual(2);
      await p.context().close();
    }, 180000);
});

describe("a phone starts low", () => {
  it("asks for the lowest rung first and its first rung event is level 0",
    async () => {
      hits.length = 0;
      const c = await open("engine=hlsjs&buf=6", { phone: true });
      const p = c.page;
      expect(await handle(p, (h) => h.form)).toBe("phone");
      expect(await handle(p, (h) => h.plan.startRung)).toBe(0);
      expect(await until(p, async () => (await rungs(p)).length > 0, 20000))
        .toBe(true);
      const first = (await rungs(p))[0]!;
      const media = hits.map((h) => h.path).filter((x) =>
        /\/r\d+\//.test(x));
      proof["phone-start"] = { firstRung: [first.level, first.name,
        first.height], firstMediaRequests: media.slice(0, 3) };
      expect(first.level).toBe(0);
      expect(first.name).toBe(manifest.rungs[0]!.name);
      expect(media[0]).toContain(`/${manifest.rungs[0]!.name}/`);
      await p.context().close();
    }, 60000);
});

describe("native HLS", () => {
  it("plays when the browser has it, with no hls.js chunk", async () => {
    const c = await open("engine=native");
    const p = c.page;
    expect(await handle(p, (h) => h.engine())).toBe("native");
    expect(await until(p, () => handle(p, (h) => h.video.currentTime > 1),
      30000)).toBe(true);
    const v = await handle(p, (h) => [h.video.videoWidth,
      h.video.videoHeight, h.state()]);
    proof["native"] = { size: v.slice(0, 2), state: v[2] };
    expect(v[0]).toBeGreaterThan(0);
    expect(v[2]).toBe("playing");
    await p.context().close();
  }, 60000);
});

describe("the poster is the floor", () => {
  it("a stream that does not load leaves the poster and no error", async () => {
    const c = await open("engine=hlsjs&bad=1");
    const p = c.page;
    expect(await until(p, async () => (await handle(p, (h) => h.state()))
      === "poster", 20000)).toBe(true);
    const v = await handle(p, (h) => [h.engine(), h.video.poster,
      h.video.hasAttribute("src")]);
    proof["failed-stream"] = v;
    expect(v[0]).toBe("poster");
    expect(String(v[1])).toContain("/film/poster.jpg");
    expect(v[2]).toBe(false);
    await p.context().close();
  }, 60000);

  it("no engine at all shows the poster and asks for nothing", async () => {
    hits.length = 0;
    const c = await open("none=1");
    const p = c.page;
    expect(await handle(p, (h) => [h.engine(), h.state()])).toEqual([
      "poster", "poster"]);
    await p.waitForTimeout(500);
    expect(hits.filter((h) => /m3u8|m4s/.test(h.path))).toEqual([]);
    expect(await p.locator(".mf-hls__play").isHidden()).toBe(true);
    await p.context().close();
  });
});

describe("a held film", () => {
  it("reduced motion waits for a press, in English and Arabic", async () => {
    for (const lang of ["en", "ar"]) {
      hits.length = 0;
      const c = await open(`engine=hlsjs&lang=${lang}`, { reduced: true });
      const p = c.page;
      expect(await handle(p, (h) => h.form)).toBe("still");
      await p.waitForTimeout(600);
      expect(hits.filter((h) => /m3u8|m4s/.test(h.path))).toEqual([]);
      const b = p.locator(".mf-hls__play");
      expect(await b.isVisible()).toBe(true);
      const box = (await b.boundingBox())!;
      const root = (await p.locator(".mf-hls").boundingBox())!;
      const side = box.x - root.x < root.x + root.width - box.x - box.width ?
        "left" : "right";
      proof[`held-${lang}`] = { label: await b.textContent(), side };
      expect(await b.textContent()).toBe(lang === "ar"
        ? clientLine("site-words.play-film").ar :
        "Play film");
      const rtl = lang === "ar" && clientGroupShown("site-words.play-film");
      expect(side).toBe(rtl ? "right" : "left");
      expect(await p.locator(".mf-hls").getAttribute("dir"))
        .toBe(rtl ? "rtl" : "ltr");
      await b.click();
      expect(await until(p, async () => (await handle(p, (h) => h.state()))
        === "playing", 30000)).toBe(true);
      await p.context().close();
    }
  }, 90000);
});

describe("off screen", () => {
  it("plays when seen and pauses when it leaves the screen", async () => {
    const c = await open("engine=hlsjs&buf=6&gap=2400");
    const p = c.page;
    await p.waitForTimeout(1500);
    expect(await handle(p, (h) => h.state())).toBe("idle");
    await p.evaluate(() => window.scrollTo(0, 2300));
    expect(await until(p, async () => (await handle(p, (h) => h.state()))
      === "playing", 30000)).toBe(true);
    await p.evaluate(() => window.scrollTo(0, 0));
    expect(await until(p, () => handle(p, (h) => h.video.paused), 5000))
      .toBe(true);
    proof["off-screen"] = "idle until seen; paused after scrolling away";
    await p.context().close();
  }, 90000);
});
