// Follow-ups 3a, item 6: a cut-out frame must not ghost over the one
// before it. A real Chromium frame read: scroll from frame 0 to the
// last frame, then read the canvas where frame 0 had drawn.
import { createServer, type Server } from "node:http";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { launch } from "./serve";

const PROOF = process.env["PROOF_DIR"];
let server: Server, url = "", browser: Browser;
type Hooks = { loaded(): number; alpha(x: number, y: number): number;
  green(): number };
const hooks = "(window).__seq";

beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./sequence-ghost-entry.ts", import.meta.url)
      .pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error" });
  const js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    if ((req.url ?? "").startsWith("/main.js")) {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else {
      res.writeHead(200, { "content-type": "text/html" }).end(
        '<!doctype html><meta charset="utf-8">'
        + '<script type="module" src="/main.js"></script>');
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number })
    .port}`;
  browser = await launch();
});
afterAll(async () => { await browser.close(); server.close(); });

describe("scroll sequence of cut-out frames", () => {
  it("clears the canvas before each frame: no ghost of frame 0",
    async () => {
      const p = await (await browser.newContext({
        viewport: { width: 800, height: 600 } })).newPage();
      await p.goto(url);
      await p.waitForFunction(`${hooks} && ${hooks}.loaded() >= 1`);
      const a = (x: number, y: number) =>
        p.evaluate(([i, j]) => ((window as never as { __seq: Hooks })
          .__seq.alpha(i!, j!)), [x, y]);
      expect(await a(50, 50)).toBe(255);          // frame 0 is shown
      await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
      await p.waitForFunction(`${hooks}.green() === 1`,
        undefined, { timeout: 5000 });          // frame 1 is shown
      expect(await a(160, 50)).toBe(255);          // frame 1's block
      expect(await a(50, 50)).toBe(0);             // no ghost of frame 0
      expect(await a(5, 5)).toBe(0);
      if (PROOF) {
        mkdirSync(PROOF, { recursive: true });
        await p.screenshot({ path: join(PROOF, "sequence-last-frame.png"),
          clip: { x: 0, y: 0, width: 200, height: 100 } });
      }
      await p.close();
    });
});
