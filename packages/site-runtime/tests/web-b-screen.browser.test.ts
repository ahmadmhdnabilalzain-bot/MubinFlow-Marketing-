import { createServer, type Server } from "node:http";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch } from "./serve";
import { makePhoneGlb } from "../scripts/make-phone-glb";

// Set PROOF_DIR to also file the numbers and the pictures.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};

let server: Server, url = "", browser: Browser;
const files: Record<string, { type: string; body: Buffer }> = {};

function ff(args: string[]): void {
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...args]);
  if (r.status !== 0) throw new Error("ffmpeg: " + r.stderr.toString());
}

beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./web-b-screen-entry.ts", import.meta.url)
      .pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  const dir = mkdtempSync(join(tmpdir(), "screen-"));
  // A moving test pattern, 2 s, VP8: the screen's muted loop.
  ff(["-f", "lavfi", "-i", "testsrc2=s=240x480:r=15:d=2", "-c:v", "libvpx",
    "-b:v", "400k", "-pix_fmt", "yuv420p", join(dir, "loop.webm")]);
  // The poster: one flat colour, exact in RGB.
  ff(["-f", "lavfi", "-i", "color=c=0x3cb464:s=64x64", "-frames:v", "1",
    "-vf", "format=rgb24", join(dir, "poster.png")]);
  files["/main.js"] = { type: "text/javascript",
    body: Buffer.from(out.outputFiles[0]!.text) };
  files["/phone.glb"] = { type: "model/gltf-binary", body: makePhoneGlb() };
  files["/bare.glb"] = { type: "model/gltf-binary",
    body: makePhoneGlb({ name: "Glass" }) };
  files["/loop.webm"] = { type: "video/webm",
    body: readFileSync(join(dir, "loop.webm")) };
  files["/poster.png"] = { type: "image/png",
    body: readFileSync(join(dir, "poster.png")) };
  server = createServer((req, res) => {
    const f = files[(req.url ?? "/").split("?")[0]!];
    if (f) {
      res.writeHead(200, { "content-type": f.type,
        "content-length": f.body.length, "accept-ranges": "none" })
        .end(req.method === "HEAD" ? undefined : f.body);
    } else if ((req.url ?? "/").startsWith("/missing")) {
      res.writeHead(404).end();
    } else {
      res.writeHead(200, { "content-type": "text/html" }).end(
        '<!doctype html><meta charset="utf-8">' +
        '<script type="module" src="/main.js"></script>');
    }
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

async function open(query = "") {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(`${url}/?${query}`);
  await page.waitForFunction(() => "__ws" in window);
  return page;
}
type Ws = { __ws: Record<string, (...a: never[]) => unknown> };
const ws = <T>(page: Page, n: string, ...a: unknown[]) =>
  page.evaluate(([name, args]) => (window as never as Ws).__ws[name as string]!(
    ...(args as never[])), [n, a] as const) as Promise<T>;
type State = { form: string; source: string; why: string; playing: boolean;
  frames: number; space: string | null; reason: string;
  video: { muted: boolean; loop: boolean; playsInline: boolean;
    autoplay: boolean; paused: boolean; time: number; ready: number } | null };
const state = (p: Page) => ws<State>(p, "state");
const frame = async (p: Page, name?: string) => {
  await p.evaluate(() => new Promise((r) =>
    requestAnimationFrame(() => requestAnimationFrame(r))));
  const png = await p.screenshot({ type: "png" });
  if (PROOF && name) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, name + ".png"), png);
  }
  return ws<number>(p, "keep", png.toString("base64"));
};
const near = (a: number[], b: number[], tol: number) =>
  a.every((v, i) => Math.abs(v - b[i]!) <= tol);

describe("a canvas on the screen mesh, colour measured", () => {
  it("shows the source's colours on the glass", async () => {
    const page = await open("src=canvas");
    expect((await ws<{ source: string }>(page, "ready")).source)
      .toBe("canvas");
    await page.waitForFunction("__ws.state().frames > 3");
    const i = await frame(page, "canvas-screen");
    const left = await ws<number[]>(page, "px", i, 360, 300);
    const right = await ws<number[]>(page, "px", i, 440, 300);
    const srcA = (await ws<number[]>(page, "source", 8, 8));
    const srcB = (await ws<number[]>(page, "source", 56, 8));
    expect({ left, srcA }).toSatisfy(() => near(left, srcA, 4));
    expect(near(right, srcB, 4)).toBe(true);
    expect((await state(page)).space).toBe("srgb");
    proof["colour"] = { source: [srcA, srcB], glass: [left, right],
      space: "srgb", tolerance: 4 };
    await page.close();
  });

  it("would show a wrong colour if the space were wrong", async () => {
    const page = await open("src=canvas");
    await ws(page, "ready");
    await page.waitForFunction("__ws.state().frames > 3");
    await ws(page, "breakSpace");
    const i = await frame(page);
    const left = await ws<number[]>(page, "px", i, 360, 300);
    const srcA = await ws<number[]>(page, "source", 8, 8);
    expect(near(left, srcA, 4)).toBe(false);
    proof["colour-broken"] = { source: srcA, glass: left };
    await page.close();
  });
});

describe("a muted loop on a phone model", () => {
  const q = "video=/loop.webm&poster=/poster.png&sway=0.25";
  it("plays muted and looping, and two frames differ", async () => {
    const page = await open(q);
    expect((await ws<{ source: string }>(page, "ready")).source)
      .toBe("video");
    await page.waitForFunction("__ws.state().video.time > 0.2");
    const s = await state(page);
    expect(s.video).toMatchObject({ muted: true, loop: true,
      playsInline: true, autoplay: true, paused: false });
    expect(s.playing).toBe(true);
    const a = await frame(page, "video-a");
    await page.waitForTimeout(500);
    const b = await frame(page, "video-b");
    const n = await ws<number>(page, "differ", a, b, 60);
    expect(n).toBeGreaterThan(500);
    proof["loop"] = { muted: s.video!.muted, loop: s.video!.loop,
      differingPixels: n, region: "120x120 at screen centre" };
    // The loop wraps: a 2 s clip is still playing after 2.5 s.
    await page.waitForFunction("__ws.state().video.time < 1.5");
    expect((await state(page)).video!.paused).toBe(false);
    await page.close();
  });

  it("pauses off screen and plays again when seen", async () => {
    const page = await open(q);
    await ws(page, "ready");
    await page.waitForFunction("__ws.state().playing");
    await page.evaluate(() => scrollTo(0, 2000));
    await page.waitForFunction("__ws.state().video.paused");
    const off = await state(page);
    expect(off.playing).toBe(false);
    const t1 = off.video!.time;
    await page.waitForTimeout(400);
    expect((await state(page)).video!.time).toBe(t1);
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForFunction("!__ws.state().video.paused");
    expect((await state(page)).playing).toBe(true);
    proof["pause"] = { pausedAtOffscreen: off.video!.paused, time: t1,
      resumed: true };
    await page.close();
  });
});

describe("the poster is the floor", () => {
  it("shows the poster when the video fails", async () => {
    const page = await open("video=/missing.webm&poster=/poster.png");
    await ws(page, "ready");
    await page.waitForFunction('__ws.state().source === "poster"');
    const s = await state(page);
    expect(s.why).toBe("video error");
    const i = await frame(page, "poster-after-failure");
    const px = await ws<number[]>(page, "px", i, 400, 300);
    expect(near(px, [0x3c, 0xb4, 0x64], 4)).toBe(true);
    proof["poster"] = { why: s.why, glass: px, poster: [0x3c, 0xb4, 0x64] };
    await page.close();
  });

  it("with no poster either, the glass stays dark and says why", async () => {
    const page = await open("video=/missing.webm");
    await ws(page, "ready");
    await page.waitForFunction('__ws.state().why === "video error"');
    expect((await state(page)).source).toBe("none");
    await page.close();
  });

  it("reduced motion shows the poster and starts no video", async () => {
    const page = await open("rm=1&video=/loop.webm&poster=/poster.png");
    const r = await ws<{ form: string; source: string }>(page, "ready");
    expect(r).toMatchObject({ form: "still", source: "poster" });
    expect((await state(page)).video).toBeNull();
    await page.close();
  });

  it("a missing screen name falls back to the page poster", async () => {
    const page = await open("screen=Display&video=/loop.webm");
    const r = await ws<{ form: string; reason: string }>(page, "ready");
    expect(r.form).toBe("static");
    expect(r.reason).toContain('no mesh named "Display"');
    await page.close();
  });
});
