import { createServer, type Server } from "node:http";
import {
  cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch } from "./serve";
import { packWebAlpha, type WebAlphaResult } from "../../edit/src/web-alpha";
import { makeRingFrames } from "../../edit/tests/support/alpha-frames";

// Set PROOF_DIR to also file the numbers, the made files and pictures.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};
const BG = [47, 125, 107];                          // the page, #2f7d6b
const MIME: Record<string, string> = { ".webm": "video/webm",
  ".webp": "image/webp", ".json": "application/json" };

let server: Server, url = "", browser: Browser, made: WebAlphaResult;
const root = mkdtempSync(join(tmpdir(), "mf-alpha-site-"));
const media = join(root, "media");

/** Alpha planes of a run of frames, read by ffmpeg. */
function planes(args: string[]): Uint8Array[] {
  const b = execFileSync("ffmpeg", ["-v", "error", ...args, "-vf",
    "format=rgba", "-f", "rawvideo", "-"], { maxBuffer: 1 << 28 });
  const n = Math.floor(b.length / (320 * 180 * 4));
  return Array.from({ length: n }, (_, k) => Uint8Array.from(
    { length: 320 * 180 }, (_v, i) => b[(k * 320 * 180 + i) * 4 + 3]!));
}
/** The darkest red the wall has in any source frame: the ring turns, so
 * the frame on screen may be a shaded one. */
function darkestWall(dir: string): number {
  const b = execFileSync("ffmpeg", ["-v", "error", "-framerate", "24", "-i",
    join(dir, "%04d.png"), "-vf", "format=rgba", "-f", "rawvideo", "-"],
  { maxBuffer: 1 << 28 });
  const size = 320 * 180 * 4, at = (44 * 320 + 160) * 4;
  return Math.min(...Array.from({ length: Math.floor(b.length / size) },
    (_, k) => b[k * size + at]!));
}
const diff = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i]! - b[i]!);
  return s / a.length;
};
const nearest = (shown: number[], refs: Uint8Array[]) => {
  const d = refs.map((r) => diff(shown, r));
  const best = Math.min(...d);
  return { frame: d.indexOf(best), diff: best };
};

beforeAll(async () => {
  const frames = join(root, "frames");
  await makeRingFrames(frames);
  made = await packWebAlpha({ source: { dir: frames }, fps: 24,
    outDir: media, name: "ring" });
  const out = await build({
    entryPoints: [new URL("./web-b-alpha-entry.ts", import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  const js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0]!;
    if (path === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else if (path.startsWith("/media/")) {
      try {
        const body = readFileSync(join(root, path));
        res.writeHead(200, { "content-type": MIME[extname(path)]
          ?? "application/octet-stream" }).end(body);
      } catch { res.writeHead(404).end(); }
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
    mkdirSync(join(PROOF, "assets"), { recursive: true });
    cpSync(media, join(PROOF, "assets"), { recursive: true });
    writeFileSync(join(PROOF, "numbers.json"),
      JSON.stringify(proof, null, 2) + "\n");
  }
  await browser.close(); server.close();
});

type Wa = { __wa: Record<string, (...a: never[]) => unknown> };
async function open(query = "") {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(`${url}/?${query}`);
  await page.waitForFunction(() => "__wa" in window);
  return page;
}
const wa = <T>(page: Page, n: string, ...a: unknown[]) => page.evaluate(
  ([name, args]) => (window as never as Wa).__wa[name as string]!(
    ...(args as never[])), [n, a] as const) as Promise<T>;
const state = (p: Page) => wa<{ rung: string; failed: string[]; tag: string;
  label: string; time: number | null; ready: number | null }>(p, "state");
const manifest = () => ({ ...made.manifest });

describe("a cut-out product loop in Chromium", () => {
  it("plays the VP9 alpha webm and the page shows through it",
    async () => {
      const page = await open();
      expect((await wa<{ rung: string }>(page, "mount", manifest())).rung)
        .toBe("webm");
      await page.waitForFunction(() => {
        const s = (window as never as Wa).__wa["state"]!() as
          { time: number | null; ready: number | null };
        return (s.time ?? 0) > 0.3 && (s.ready ?? 0) >= 2;
      });
      expect(await state(page)).toMatchObject({ tag: "VIDEO",
        label: "Gold ring" });
      const a = await wa<number[]>(page, "alpha");
      const at = (x: number, y: number) => a[y * 320 + x]!;
      expect(at(2, 2)).toBe(0);                      // a corner: empty
      expect(at(160, 90)).toBe(0);                   // the ring's hole
      expect(at(160, 44)).toBeGreaterThanOrEqual(250);   // its wall
      const near = nearest(a, planes(["-framerate", "24", "-i",
        join(root, "frames", "%04d.png")]));
      expect(near.diff).toBeLessThan(6);
      // the page's own colour in the empty parts, gold on the wall
      const shot = await page.screenshot({ clip: { x: 40, y: 0,
        width: 320, height: 180 } });
      const px = await wa<number[][]>(page, "pixels",
        shot.toString("base64"), [[2, 2], [160, 90], [160, 44]]);
      for (const k of [0, 1]) {
        px[k]!.slice(0, 3).forEach((v, i) =>
          expect(Math.abs(v - BG[i]!)).toBeLessThanOrEqual(2));
      }
      const darkest = darkestWall(join(root, "frames"));
      expect(darkest).toBeGreaterThan(BG[0]! + 30);
      expect(px[2]![0]).toBeGreaterThan(darkest - 12);
      expect(px[2]![0]! - px[2]![2]!).toBeGreaterThan(60);
      proof["webm"] = { rung: "webm", alphaCorner: at(2, 2),
        alphaHole: at(160, 90), alphaWall: at(160, 44),
        nearestSourceFrame: near.frame, meanAlphaDiff: near.diff,
        screenshotPixels: { corner: px[0], hole: px[1], wall: px[2] } };
      if (PROOF) {
        mkdirSync(PROOF, { recursive: true });
        writeFileSync(join(PROOF, "loop-over-page.png"), shot);
      }
    });

  it("falls back when the webm file does not load", async () => {
    const page = await open();
    await wa(page, "mount", { ...manifest(), webm: "missing.webm" });
    await page.waitForFunction(() => (window as never as Wa)
      .__wa["state"]!() && ((window as never as Wa).__wa["state"]!() as
      { rung: string }).rung === "sequence");
    const s = await state(page);
    expect(s.rung).toBe("sequence");
    expect(s.failed[0]).toContain("webm");
    proof["fallback"] = { rung: s.rung, failed: s.failed };
  });
});

describe("the image-sequence rung", () => {
  const seq = () => planes(["-start_number", "1", "-i",
    join(media, "ring-seq", "%04d.webp")]);
  it("keeps alpha and leaves no ghost of the last frame", async () => {
    const page = await open("deny=webm,quicktime");
    expect((await wa<{ rung: string }>(page, "mount", manifest())).rung)
      .toBe("sequence");
    const refs = seq();
    expect(refs).toHaveLength(24);
    const span = 4 * 600 - 600, seen: Record<string, unknown>[] = [];
    for (const p of [0, 0.5, 1]) {
      await page.evaluate((y) => scrollTo(0, y), p * span);
      let a: number[] = [], near = { frame: 0, diff: 99 };
      for (let tries = 0; tries < 40 && near.diff > 3; tries++) {
        await page.waitForTimeout(100);
        a = (await wa<number[] | null>(page, "alpha")) ?? [];
        if (a.length) near = nearest(a, refs);
      }
      // every pixel of what shows is one whole delivered frame's alpha
      expect(near.diff).toBeLessThan(3);
      expect(a[2 * 320 + 2]).toBe(0);
      seen.push({ scroll: p, frame: near.frame, meanAlphaDiff: near.diff });
    }
    const frames = seen.map((s) => s["frame"] as number);
    expect(new Set(frames).size).toBe(3);        // three stops, three frames
    proof["sequence"] = seen;
  });

  it("shows the one still for reduced motion", async () => {
    const page = await open("rm=1");
    expect((await wa<{ rung: string }>(page, "mount", manifest())).rung)
      .toBe("still");
    await page.waitForFunction(() => (window as never as Wa)
      .__wa["alpha"]!() !== null);
    const s = await state(page);
    expect(s).toMatchObject({ tag: "IMG", label: "Gold ring" });
    proof["still"] = { rung: s.rung };
  });
});

describe("the made files", () => {
  it("are the ones the page was given", () => {
    expect(readdirSync(media).sort()).toEqual(["ring-seq", "ring.alpha.json",
      "ring.webm"]);
    proof["made"] = { checks: made.checks, mov: made.mov,
      movReason: made.movReason, sequence: made.sequence };
  });
});
