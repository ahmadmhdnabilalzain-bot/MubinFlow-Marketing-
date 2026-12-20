// The live run: an Arabic word and an English word, each formed,
// scattered by a real pointer and returned, in headless Chromium, with
// frames captured; then the same under reduced motion. Writes the
// frames and run.json under lab/cap-map and the proof under
// docs/verification. No model, picture or voice call: spend is nil.
import type { Page } from "playwright-core";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formFromWord } from "../src/text";
import type { FormShape } from "../src/form";
import { bundle, launch, openPage } from "./bundle";
import { proofText } from "./proof";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const out = path.join(root, "lab/cap-map/web-a/cap-particle-form");
const W = 800, H = 320;
const WORDS = [
  { id: "arabic", text: "الإمارات", note: "hamza below the alef" },
  { id: "english", text: "Jewellery", note: "J and y descend" },
];

const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");

/** Lit extent of the canvas, in px: what a visitor would see. */
const lit = (p: Page) => p.evaluate(() => {
  const c = document.querySelector("canvas")!;
  const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height);
  let x0 = c.width, x1 = -1, y0 = c.height, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    if (d.data[(y * c.width + x) * 4 + 3]! > 16) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  return { x0, y0, x1, y1 };
});

/** The canvas on the page's dark ground, with the stats read in the
 *  same instant, so a frame and its numbers never drift apart. */
async function shot(p: Page, name: string) {
  const r = await p.evaluate(() => {
    const c = document.querySelector("canvas")!;
    const k = document.createElement("canvas");
    k.width = c.width; k.height = c.height;
    const x = k.getContext("2d")!;
    x.fillStyle = "#0d0d12"; x.fillRect(0, 0, k.width, k.height);
    x.drawImage(c, 0, 0);
    const h = (globalThis as unknown as { H: { stats: () => {
      displacement: number; still: boolean; running: boolean } } }).H;
    return { url: k.toDataURL("image/png"), ...h.stats() };
  });
  const buf = Buffer.from(r.url.slice(r.url.indexOf(",") + 1), "base64");
  writeFileSync(path.join(out, `${name}.png`), buf);
  return { name, sha: sha(buf), displacement: r.displacement,
    still: r.still, running: r.running };
}

async function animated(js: string, browser: Awaited<ReturnType<
  typeof launch>>, w: typeof WORDS[number], shape: FormShape) {
  const page = await openPage(browser, js, false, shape);
  const rows: Record<string, unknown>[] = [];
  const snap = async (n: string) => rows.push(await shot(page,
    `${w.id}-${n}`));
  await snap("1-start-scattered");
  await page.waitForTimeout(180); await snap("2-assembling");
  await page.waitForTimeout(3500); await snap("3-formed");
  const formed = rows[2] as { sha: string };
  await page.mouse.move(W / 2 - 60, H / 2);
  await page.mouse.move(W / 2, H / 2, { steps: 6 });
  await page.waitForTimeout(300); await snap("4-pointer-scatter");
  await page.mouse.move(W / 2, H + 40);
  await page.waitForTimeout(250); await snap("5-returning");
  await page.waitForTimeout(4200); await snap("6-returned");
  const back = rows[5] as { sha: string; displacement: number };
  const reach = await lit(page);
  await page.context().close();
  return { rows, returnedIdentical: back.sha === formed.sha,
    formedSha: formed.sha, reach };
}

async function reducedRun(js: string, browser: Awaited<ReturnType<
  typeof launch>>, w: typeof WORDS[number], shape: FormShape) {
  const page = await openPage(browser, js, true, shape);
  const first = await shot(page, `${w.id}-reduced-motion`);
  await page.mouse.move(W / 2, H / 2, { steps: 4 });
  await page.waitForTimeout(500);
  const after = await shot(page, `${w.id}-reduced-motion-pointer`);
  await page.context().close();
  return { first, after, unchanged: first.sha === after.sha };
}

async function main() {
  mkdirSync(out, { recursive: true });
  const js = await bundle();
  const browser = await launch();
  const results: Record<string, unknown>[] = [];
  for (const w of WORDS) {
    const t0 = Date.now();
    const shape = await formFromWord(w.text, { width: W, height: H,
      count: 3600 });
    const buildMs = Date.now() - t0;
    const a = await animated(js, browser, w, shape);
    const r = await reducedRun(js, browser, w, shape);
    const rs = r.first;
    const same = rs.sha === a.formedSha;
    results.push({ id: w.id, text: w.text, note: w.note, buildMs,
      particles: shape.count, shaped: shape.shaped, box: shape.box,
      gap: shape.gap, litExtent: a.reach, frames: a.rows,
      returnedIdenticalToFormed: a.returnedIdentical,
      reduced: { ...r, sameAsFormedFrame: same } });
    console.log(w.id, "built in", buildMs, "ms");
  }
  await browser.close();
  const run = { stamp: new Date().toISOString(), spendUsd: 0,
    viewport: { W, H }, results };
  writeFileSync(path.join(out, "run.json"), JSON.stringify(run, null, 1));
  const doc = path.join(root, "docs/verification/cap-particle-form.txt");
  writeFileSync(doc, proofText(run.stamp,
    results as unknown as Parameters<typeof proofText>[1]) + "\n");
  console.log("wrote", path.relative(root, doc));
}

main().catch((e) => { console.error(e); process.exit(1); });
