// Contact sheets and side-by-sides from a live run (LEDGER 4ns): for
// lead review only, nothing here claims a result.
//   families-<sector>-<lang>.jpg : each family of a sector, every layout
//   side-<sector>-<lang>.jpg     : before | after | the best references
// Usage: node make-sheets.mjs <live-dir> <shots-dir>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { CLIENTS } from "./clients.mjs";
import { MARKETING_FAMILIES } from
  "../../packages/social-templates/src/index.ts";

const [live, shots] = process.argv.slice(2);
const EV = process.env.EV ?? path.resolve("../w-visual-evidence/shots");
fs.mkdirSync(shots, { recursive: true });
const ff = (args) => execFileSync("ffmpeg", ["-loglevel", "error", "-y",
  ...args]);

function slides(base, kind, lang, n, key = "") {
  const d = path.join(base, `${kind}-${lang}`);
  const sub = fs.readdirSync(d).find((x) => x.includes(`-${key}-`)
    || !key);
  const dir = path.join(d, sub, "social");
  const all = fs.existsSync(dir) ? dir : path.join(d, sub);
  return fs.readdirSync(all).filter((f) => /^slide-\d+\.(jpg|png)$/.test(f))
    .sort().slice(0, n).map((f) => path.join(all, f));
}

/** Files side by side at one height. */
function row(files, h, out) {
  const ins = files.flatMap((f) => ["-i", f]);
  const sc = files.map((_, i) => `[${i}]scale=-2:${h}[s${i}]`).join(";");
  const st = files.map((_, i) => `[s${i}]`).join("");
  ff([...ins, "-filter_complex", `${sc};${st}hstack=${files.length}`,
    "-q:v", "4", out]);
}

const tmp = fs.mkdtempSync(path.join(shots, ".t-"));
function families(c, lang, sector) {
  const rows = MARKETING_FAMILIES.filter((f) => f.sector === sector).map((f, k) => {
    const car = slides(path.join(live, f.id), "carousel", lang, 4, c.photo);
    const st = slides(path.join(live, f.id), "story", lang, 3, c.photo);
    const po = slides(path.join(live, f.id), "picture", lang, 1, c.photo);
    const r = path.join(tmp, `${sector}-${lang}-${k}.jpg`);
    row([...po, ...car, ...st], 440, r);
    return r;
  });
  const out = path.join(shots, `families-${sector}-${lang}.jpg`);
  ff([...rows.flatMap((r) => ["-i", r]), "-filter_complex",
    `vstack=${rows.length}`, "-q:v", "5", out]);
}

/** A strip of the social rivals' shown work, cropped from the pictures
 * of lab/w-visual-evidence. */
function references(h, out) {
  const crops = [["feedbird/home-desktop-first.webp",
    "crop=iw*0.52:ih*0.97:iw*0.5:0"],
  ["99dollarsocial/work-desktop-first.webp", "crop=iw:ih*0.5:0:ih*0.5"],
  ["mixbloom/home-desktop-first.webp", "crop=iw*0.5:ih:iw*0.5:0"]];
  const parts = crops.map(([f, c], i) => {
    const p = path.join(tmp, `ref${i}.jpg`);
    ff(["-i", path.join(EV, f), "-vf", `${c},scale=-2:${h}`, "-q:v", "4", p]);
    return p;
  });
  row(parts, h, out);
}

function side(c, lang, sector, fam) {
  const b = path.join(live, "before"), a = path.join(live, fam);
  const pick = (base, kind, n, i) => slides(base, kind, lang, n,
    c.photo)[i];
  const files = [pick(b, "picture", 1, 0), pick(a, "picture", 1, 0),
    pick(b, "carousel", 4, 0), pick(a, "carousel", 4, 0),
    pick(b, "story", 3, 0), pick(a, "story", 3, 0)];
  const top = path.join(tmp, `side-${sector}-${lang}.jpg`);
  row(files, 560, top);
  const w = execFileSync("ffprobe", ["-v", "error", "-show_entries",
    "stream=width", "-of", "csv=p=0", top]).toString().trim();
  const ref = path.join(tmp, "refs.jpg");
  references(300, ref);
  ff(["-i", top, "-i", ref, "-filter_complex", `[1]scale=${w}:-2[r];`
    + "[0][r]vstack", "-q:v", "5", path.join(shots,
    `side-${sector}-${lang}.jpg`)]);
}

for (const c of Object.values(CLIENTS)) {
  const fams = MARKETING_FAMILIES.filter((f) => f.sector === c.sector);
  for (const lang of ["en", "ar"]) {
    families(c, lang, c.sector);
    side(c, lang, c.sector, fams[0].id);
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log("sheets in", shots);
