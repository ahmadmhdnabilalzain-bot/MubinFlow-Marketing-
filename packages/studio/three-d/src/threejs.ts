// Three.js + WebGL in the headless Chromium; physics with Rapier in
// Node; accumulation rendering (time, lens, pixel, light) per frame.
import { createServer, type Server } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { chromium, type Page } from "playwright-core";
import { compileShot } from "./compile";
import { DEFAULT_TEXTURES, framePath, type RenderOptions, type RenderResult,
  type ShotRenderer } from "./renderer";
import type { Tracks } from "./compile";
import type { ShotInput } from "./schema";
import { simulateRapier } from "./sim-rapier";
import { validateShot } from "./validate";

const here = path.dirname(fileURLToPath(import.meta.url));
const engineDir = path.join(here, "../engines/three");
// The package's entry file sits in its build folder.
const threeDir = path.dirname(createRequire(import.meta.url)
  .resolve("three"));
// Loaders that ship beside Three (a supplied GLB needs GLTFLoader).
const addonsDir = path.join(threeDir, "../examples/jsm");
const TYPES: Record<string, string> = { ".js": "text/javascript",
  ".html": "text/html", ".png": "image/png", ".json": "application/json" };

/** The file's bytes, or nothing: a missing file is a 404, not a crash. */
function read(file: string): Buffer | undefined {
  try {
    return readFileSync(file);
  } catch {
    return undefined;
  }
}

function serve(files: Record<string, Buffer | string>, texDir: string,
  missed: string[]): Promise<{ server: Server; port: number }> {
  const server = createServer((req, res) => {
    const url = (req.url ?? "/").split("?")[0]!;
    let body: Buffer | string | undefined = files[url];
    if (!body && url === "/page.html") {
      body = read(path.join(engineDir, "page.html"));
    } else if (!body && url.startsWith("/engine/")) {
      body = read(path.join(engineDir, path.basename(url)));
    } else if (!body && url.startsWith("/vendor/three/")) {
      body = read(path.join(threeDir, path.basename(url)));
    } else if (!body && url.startsWith("/vendor/three-addons/")) {
      const f = path.join(addonsDir, url.slice(21));
      if (f.startsWith(addonsDir + path.sep)) body = read(f);
    } else if (!body && url.startsWith("/tex/")) {
      body = read(path.join(texDir, path.basename(url)));
    }
    if (!body) {
      missed.push(url);
      res.writeHead(404); res.end(); return;
    }
    res.writeHead(200, { "content-type":
      TYPES[path.extname(url)] ?? "application/octet-stream" });
    res.end(body);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () =>
    resolve({ server, port: (server.address() as { port: number }).port })));
}

type Run = { c: ReturnType<typeof compileShot>;
  shot: ReturnType<typeof validateShot>;
  tracks: Tracks; simSeconds: number; t0: number };

/** Load the job into the page and render the asked frames. */
async function drive(page: Page, port: number, r: Run,
  o: RenderOptions): Promise<RenderResult> {
  const { c, tracks, simSeconds, t0 } = r;
  await page.goto(`http://127.0.0.1:${port}/page.html`);
  await page.waitForFunction("window.shotReady === true");
  const info = await page.evaluate(async (base) => {
    const w = window as unknown as { shot: { load: Function } };
    const job = await (await fetch(`${base}/job.json`)).json();
    const tr = await (await fetch(`${base}/tracks.json`)).json();
    return w.shot.load(job, tr, `${base}/tex/`);
  }, `http://127.0.0.1:${port}`);
  if (!info.floatBlend) throw new Error("EXT_float_blend missing");
  const passes = o.samples ?? r.shot.render.samples;
  const files: string[] = [];
  const per: number[] = [];
  const used: number[] = [];
  for (let n = o.from ?? 1; n <= (o.to ?? c.frames); n += o.step ?? 1) {
    const t = Date.now();
    const res: { url: string; passes: number } =
      await page.evaluate(([f, p]) => {
        const w = window as unknown as { shot: { frame: Function } };
        return w.shot.frame(f, p);
      }, [n - 1, passes] as const);
    const file = framePath(o.outDir, n);
    writeFileSync(file, Buffer.from(res.url.split(",")[1]!, "base64"));
    used.push(res.passes);
    files.push(file);
    per.push((Date.now() - t) / 1000);
  }
  return { engine: "three", files, secondsTotal: (Date.now() - t0) / 1000,
    secondsPerFrame: per, tracks, simSeconds, passes: used };
}

export const threeRenderer: ShotRenderer = {
  name: "three",
  async available() {
    try {
      const b = await chromium.launch();
      await b.close();
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: `Chromium not launchable: ${String(e)
        .slice(0, 200)}` };
    }
  },
  async render(input: ShotInput, o: RenderOptions): Promise<RenderResult> {
    const shot = validateShot(input);
    mkdirSync(o.outDir, { recursive: true });
    const c = compileShot(shot, { assetDir: o.textureDir });
    const t0 = Date.now();
    const tracks = o.tracks ?? await simulateRapier(c);
    const simSeconds = (Date.now() - t0) / 1000;
    const missed: string[] = [];
    const { server, port } = await serve(
      { "/job.json": JSON.stringify(c),
        "/tracks.json": JSON.stringify(tracks) },
      path.resolve(o.textureDir ?? DEFAULT_TEXTURES), missed);
    let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
    try {
      browser = await chromium.launch({ args: [
        "--use-gl=angle", "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
      const page = await browser.newPage();
      // A page error rejects the render; throwing inside the event
      // handler would crash the process and skip the clean-up below.
      const failed = new Promise<never>((_, reject) =>
        page.on("pageerror", reject));
      failed.catch(() => {});
      page.on("console", (m) => {
        if (m.type() === "error") console.error("[page]", m.text());
      });
      return await Promise.race([
        drive(page, port, { c, shot, tracks, simSeconds, t0 }, o),
        failed]);
    } catch (e) {
      // a file the page asked for and the server did not have is the
      // cause; the page's own error ("Event") says nothing
      if (missed.length > 0) throw new Error("render-shot: the page asked "
        + `for files that are not there: ${missed.join(", ")}`);
      throw e;
    } finally {
      await browser?.close().catch(() => {});
      server.closeAllConnections();
      server.close();
    }
  },
};
