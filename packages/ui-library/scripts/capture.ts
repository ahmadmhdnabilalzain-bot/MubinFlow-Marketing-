// Pictures and loops for every component, made from the gallery in a
// real browser: a cover at 1440 and one at 390 (light, English), and a
// 12 second loop that cross-fades light, dark, Arabic light and Arabic
// dark. Output: lab/w-component-library/{covers,loops}.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MARKETING_SPECS } from "../src";
import { openView, startGallery, type View } from "../tests/harness";

const here = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(here, "../../../lab/w-component-library");
const tmp = mkdtempSync(join(tmpdir(), "mf-cap-"));
const MAX_H = 900;
const VARIANTS: Pick<View, "lang" | "mode">[] = [
  { lang: "en", mode: "light" }, { lang: "en", mode: "dark" },
  { lang: "ar", mode: "light" }, { lang: "ar", mode: "dark" }];

const ff = (...a: string[]) => execFileSync("ffmpeg", ["-v", "error", "-y",
  ...a], { stdio: ["ignore", "inherit", "inherit"] });

function webp(png: string, out: string, width: number): void {
  ff("-i", png, "-vf", `scale=${width}:-2`, "-c:v", "libwebp",
    "-quality", "74", "-compression_level", "6", out);
}

async function shot(b: Awaited<ReturnType<typeof startGallery>>,
  file: string, v: View, path: string, scale: 1 | 2, height?: number) {
  const page = await b.browser.newPage({ viewport: { width: v.width,
    height: 900 }, reducedMotion: "reduce", deviceScaleFactor: scale });
  await page.goto(`file://${file}?lang=${v.lang}&mode=${v.mode}`
    + `&only=${v.only}`);
  await page.waitForSelector("[data-sample]");
  await page.waitForTimeout(250);
  const el = page.locator("[data-sample]");
  const box = (await el.boundingBox())!;
  const h = Math.min(height ?? box.height, MAX_H);
  await page.screenshot({ path, clip: { x: 0, y: Math.ceil(box.y),
    width: v.width, height: Math.floor(h) } });
  await page.close();
  return Math.round(box.height);
}

function loop(id: string, stills: string[], out: string): void {
  const d = [2.5, 3, 3, 3, 2.5];
  const inputs = [...stills, stills[0]!].flatMap((s, i) =>
    ["-loop", "1", "-t", String(d[i]), "-framerate", "25", "-i", s]);
  const fade = 0.5;
  let acc = "[0:v]"; let t = d[0]! - fade; let f = "";
  for (let i = 1; i < 5; i++) {
    f += `${acc}[${i}:v]xfade=transition=fade:duration=${fade}:offset=`
      + `${t.toFixed(2)}[v${i}];`;
    acc = `[v${i}]`; t += d[i]! - fade;
  }
  f += `${acc}scale=960:-2,format=yuv420p[o]`;
  ff(...inputs, "-filter_complex", f, "-map", "[o]", "-t", "12",
    "-c:v", "libx264", "-crf", "30", "-preset", "slow", "-movflags",
    "+faststart", out);
  void id;
}

async function main() {
  const g = await startGallery();
  mkdirSync(join(OUT, "covers"), { recursive: true });
  mkdirSync(join(OUT, "loops"), { recursive: true });
  const rows: string[] = [];
  for (const s of MARKETING_SPECS) {
    const base = { width: 1440, only: s.id };
    const h = await shot(g, g.file, { ...base, lang: "en", mode: "light" },
      join(tmp, `${s.id}-c.png`), 1);
    webp(join(tmp, `${s.id}-c.png`), join(OUT, "covers",
      `${s.id}-1440.webp`), 1440);
    await shot(g, g.file, { lang: "en", mode: "light", width: 390,
      only: s.id }, join(tmp, `${s.id}-p.png`), 2);
    webp(join(tmp, `${s.id}-p.png`), join(OUT, "covers",
      `${s.id}-390.webp`), 780);
    const stills: string[] = [];
    for (const v of VARIANTS) {
      const p = join(tmp, `${s.id}-${v.lang}-${v.mode}.png`);
      await shot(g, g.file, { ...base, ...v }, p, 1, Math.min(h, MAX_H));
      stills.push(p);
    }
    const mp4 = join(OUT, "loops", `${s.id}.mp4`);
    loop(s.id, stills, mp4);
    const kb = (f: string) => Math.round(statSync(f).size / 1024);
    rows.push(`${s.id.padEnd(22)} cover ${kb(join(OUT, "covers",
      `${s.id}-1440.webp`))}KB phone ${kb(join(OUT, "covers",
      `${s.id}-390.webp`))}KB loop ${kb(mp4)}KB`);
    console.log(rows.at(-1));
  }
  writeFileSync(join(tmp, "rows.txt"), rows.join("\n"));
  await g.browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
