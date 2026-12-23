// Stages that play by themselves for over five seconds have a stop
// button, named in the page's language; with less motion nothing moves.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import type { Browser } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clientLine } from "../../../org/client-arabic/lines";
import { chromiumFound, launch } from "../live/bundle";
import { WORDS } from "../src/pause";

const has = chromiumFound();
let browser: Browser;
let js: string;
beforeAll(async () => {
  if (!has) return;
  const r = await build({ stdin: { resolveDir: fileURLToPath(new URL(
    "../src", import.meta.url)), contents: `import { mountEvents } from
"./dom"; window.go = (spec) => { window.v = []; window.m = mountEvents(
document.getElementById("s"), { setParam: (k, x) => window.v.push(x) },
[spec]); };`, loader: "ts" }, bundle: true, write: false,
  format: "iife" });
  const dir = mkdtempSync(join(tmpdir(), "mf-stage-"));
  js = join(dir, "s.js");
  writeFileSync(js, r.outputFiles[0]!.text);
  browser = await launch();
}, 60_000);
afterAll(async () => { await browser?.close(); });

const spec = (loopMs?: number) => ({ kind: "stages", start: { x: 0 },
  loopMs, stages: [{ name: "a", at: 0, duration: 3000, params: { x: 1 } }] });

async function open(lang: string, loop: number | undefined,
  reduced = false) {
  const p = await browser.newPage({ reducedMotion: reduced ? "reduce"
    : "no-preference" });
  await p.setContent(`<html lang="${lang}"><body><div id="s" `
    + `style="width:300px;height:200px"></div></body></html>`);
  await p.addScriptTag({ path: js });
  await p.evaluate((s) => (window as any).go(s), spec(loop));
  return p;
}
const count = (p: any) => p.evaluate(() => (window as any).v.length);

it("carries the gated words, letter for letter", () => {
  const [stop, go] = ["pause", "play"].map((k) =>
    clientLine(`ui-words.${k}`));
  expect(WORDS).toEqual({ en: [stop!.en, go!.en], ar: [stop!.ar, go!.ar] });
});

describe.skipIf(!has)("looping stages", () => {
  it.each([["en", "Pause", "Play"], ["ar", "إيقاف مؤقت", "تشغيل"]])(
    "%s: stop and restart", async (lang, stop, go) => {
      const p = await open(lang, 4000);
      const b = p.getByRole("button", { name: stop });
      const box = (await b.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      await b.click();
      await p.waitForTimeout(100);
      const a = await count(p);
      await p.waitForTimeout(300);
      expect(await count(p)).toBe(a);
      await p.getByRole("button", { name: go }).focus();
      await p.keyboard.press("Space");
      await p.waitForTimeout(300);
      expect(await count(p)).toBeGreaterThan(a);
      await p.evaluate(() => (window as any).m.dispose());
      expect(await p.locator("button").count()).toBe(0);
      await p.close();
    }, 30_000);
  it("has no button for a short run, or with less motion", async () => {
    for (const [loop, reduced] of [[undefined, false], [4000, true]] as
      const) {
      const p = await open("en", loop, reduced);
      expect(await p.locator("button").count()).toBe(0);
      await p.close();
    }
  }, 30_000);
});
