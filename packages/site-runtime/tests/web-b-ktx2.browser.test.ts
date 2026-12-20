import { createServer, type Server } from "node:http";
import {
  mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { buildSample, SAMPLES, hasToktx } from "../../asset-pipe/src/index";
import { launch } from "./serve";

// Set PROOF_DIR to also file the numbers, the reports and a picture.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};
const BASIS = new URL("../node_modules/three/examples/jsm/libs/basis/",
  import.meta.url).pathname;
const MIME: Record<string, string> = { ".glb": "model/gltf-binary",
  ".wasm": "application/wasm", ".js": "text/javascript" };

let server: Server, url = "", browser: Browser, page: Page;
const assets = mkdtempSync(join(tmpdir(), "mf-ktx2-site-"));

beforeAll(async () => {
  const block = SAMPLES.find((s) => s.name === "architectural-block")!;
  const base = { outDir: assets };
  await buildSample({ ...block, name: "block-ktx2" },
    { ...base, textures: "ktx2" });
  await buildSample({ ...block, name: "block-webp" },
    { ...base, textures: "webp" });
  const out = await build({
    entryPoints: [new URL("./web-b-ktx2-entry.ts", import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  const js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0]!;
    const send = (b: Buffer | string, t: string) =>
      res.writeHead(200, { "content-type": t }).end(b);
    if (path === "/main.js") send(js, "text/javascript");
    else if (path.startsWith("/basis/") && readdirSync(BASIS)
      .includes(path.slice(7))) {
      send(readFileSync(BASIS + path.slice(7)),
        MIME[extname(path)] ?? "application/octet-stream");
    } else if (path.endsWith(".glb")) {
      send(readFileSync(join(assets, path)), MIME[".glb"]!);
    } else {
      send('<!doctype html><meta charset="utf-8"><body style="margin:0">' +
        '<script type="module" src="/main.js"></script>', "text/html");
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
  page = await browser.newPage();
  page.on("pageerror", (e) => { throw e; });
  await page.goto(url);
  await page.waitForFunction(() => "__wb" in window);
}, 120_000);

afterAll(async () => {
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, "numbers.json"),
      JSON.stringify(proof, null, 2) + "\n");
  }
  await browser.close(); server.close();
});

interface Run {
  via: string; url: string; formats: Record<string, boolean>;
  facts: { compressed: boolean; formatName: string; mipmaps: number;
    slot: string; width: number }[];
  textures: number; centre: number[];
}
const load = (u: string, fb: string | null, none: boolean) =>
  page.evaluate(([a, b, c]) => (window as never as {
    __wb: { load: (...x: unknown[]) => Promise<unknown> } })
    .__wb.load(a, b, c), [u, fb, none] as const) as Promise<Run>;

async function shot(name: string): Promise<void> {
  if (!PROOF) return;
  mkdirSync(PROOF, { recursive: true });
  await page.locator("canvas").last().screenshot(
    { path: join(PROOF, `${name}.png`) });
}

describe.skipIf(!hasToktx())("a KTX2 model in a real renderer", () => {
  it("holds the colour map as a compressed texture", async () => {
    const run = await load("/block-ktx2.glb", "/block-webp.glb", false);
    proof["ktx2"] = run;
    await shot("ktx2");
    expect(run.via).toBe("ktx2");
    const map = run.facts.find((f) => f.slot === "map")!;
    expect(map.compressed).toBe(true);
    expect(map.formatName).not.toContain("uncompressed");
    expect(map.mipmaps).toBeGreaterThan(1);
    expect(map.width).toBe(1024);
    expect(run.centre[3]).toBe(255);
  });

  it("falls back to the webp copy when the GPU lacks the formats",
    async () => {
      const run = await load("/block-ktx2.glb", "/block-webp.glb", true);
      proof["fallback"] = run;
      await shot("fallback");
      expect(run.via).toBe("fallback");
      expect(run.url).toBe("/block-webp.glb");
      const map = run.facts.find((f) => f.slot === "map")!;
      expect(map.compressed).toBe(false);
    });
});
