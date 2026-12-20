// The live run: 7 shapes in 4 materials (and the matcap row) over a
// landing page, one frame each at the phone budget size, with the
// cost measured: pixels, march steps and frame time. Writes under
// lab/cap-map/web-a/cap-sdf-solids and a contact sheet.
import type { Page } from "playwright-core";
import { bundle, openPage } from "./bundle";
import { budgetSize } from "../src/budget";
import { MATERIAL_IDS, SHAPE_IDS } from "../src/types";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here,
  "../../../lab/cap-map/web-a/cap-sdf-solids");
const PHONE = { w: 390, h: 844, dpr: 3 };
const call = <T,>(page: Page, fn: string, args: unknown[]) =>
  page.evaluate(([f, a]) => (globalThis as unknown as { LIVE: Record<
    string, (...x: unknown[]) => unknown> }).LIVE[f as string]!(
    ...(a as unknown[])), [fn, args] as const) as Promise<T>;
const median = (v: number[]) => [...v].sort((a, b) => a - b)[
  Math.floor(v.length / 2)]!;

async function cell(page: Page, shape: string, material: string) {
  const size = budgetSize(PHONE.w, PHONE.h, PHONE.dpr, 1.5);
  const settings = { shape, material, spin: 0.5, tilt: 0.35,
    ...(shape === "ribbon" ? { size: 0.9 } : {}) };
  const spec = { w: size.width, h: size.height, t: 1.2, bg: "page",
    settings };
  const url = await call<string>(page, "frame", [spec, "image/jpeg"]);
  const file = `${shape}-${material}.jpg`;
  writeFileSync(path.join(out, file),
    Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
  const ms = await call<number[]>(page, "timing", [spec, 3]);
  const mask = await call<number[]>(page, "pixels", [{ ...spec,
    settings: { ...settings, transparent: true } }]);
  const dbg = await call<number[]>(page, "steps", [spec]);
  let covered = 0, sum = 0, worst = 0;
  for (let i = 0; i < mask.length; i += 4) {
    if (mask[i + 3]! <= 127) continue;
    const s = dbg[i]! / 255 * 48; covered++; sum += s;
    worst = Math.max(worst, s);
  }
  return { shape, material, file, canvas: `${size.width}x${size.height}`,
    pixels: size.width * size.height, covered,
    meanSteps: +(sum / covered).toFixed(1), maxSteps: +worst.toFixed(1),
    frameMs: +median(ms).toFixed(0),
    sha256: createHash("sha256").update(readFileSync(path.join(out,
      file))).digest("hex") };
}

async function main() {
  mkdirSync(out, { recursive: true });
  const { browser, page } = await openPage(await bundle());
  const rows = [];
  for (const material of MATERIAL_IDS) for (const shape of SHAPE_IDS) {
    const row = await cell(page, shape, material);
    rows.push(row); console.log(JSON.stringify(row));
  }
  await browser.close();
  const sheet = path.join(out, "sheet.jpg");
  const list = rows.map((r) => `file '${path.join(out, r.file)}'`)
    .join("\n");
  writeFileSync(path.join(out, ".list.txt"), list + "\n");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat",
    "-safe", "0", "-i", path.join(out, ".list.txt"), "-vf",
    "scale=240:-1,tile=7x5", "-frames:v", "1", sheet]);
  execFileSync("rm", ["-f", path.join(out, ".list.txt")]);
  writeFileSync(path.join(out, "run.json"), JSON.stringify(
    { stamp: new Date().toISOString(), spendUsd: 0, phone: PHONE,
      budget: { maxPixels: 600000, maxSteps: 48 }, rows }, null, 1)
    + "\n");
}
main().catch((e) => { console.error(e); process.exit(1); });
