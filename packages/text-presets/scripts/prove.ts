// Live proof: every preset rendered as a clip, in English and Arabic,
// through the real motion-html renderer. Writes the clips and a note.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  diff, probe, renderPiece, sample, type BrandInput,
} from "@payroll/marketing-motion-html";
import { PRESET_IDS, textPiece } from "../src";

const ROOT = resolve(import.meta.dirname, "../../..");
const FONTS = resolve(ROOT, "packages/brand-kit/fonts");
const OUT = resolve(ROOT, "lab/cap-map/web-a/cap-text-presets");

const colours = { ground: "#101820", ink: "#ffffff", accent: "#f2a900" };
const EN: BrandInput = { name: "Demo Brand", colours, fonts: {
  display: "Inter", body: "Inter", files: [
    { family: "Inter", file: `${FONTS}/Inter-Bold.otf`, weight: 700 }] } };
const AR: BrandInput = { name: "Demo Brand", colours, fonts: {
  display: "Noto Sans Arabic", body: "Noto Sans Arabic", files: [
    { family: "Noto Sans Arabic", file: `${FONTS}/NotoSansArabic-Bold.ttf`,
      weight: 700 }] } };
const TEXT = {
  en: "Dubai Marina Grand Opening",
  ar: "افتتاح مارينا دبي الكبير",
};

async function one(id: string, lang: "en" | "ar"): Promise<string> {
  const piece = textPiece(TEXT[lang], id, { hold: 0.8 });
  const out = `${OUT}/${id}-${lang}.mp4`;
  await renderPiece(piece, lang === "en" ? EN : AR, {
    out, work: `${OUT}/.work/${id}-${lang}`, format: "1:1", quality: "draft",
  });
  const p = probe(out);
  const a = sample(out, 0.05), z = sample(out, p.duration - 0.1);
  const mid = sample(out, piece.anims[0]!.start + 0.1);
  const d = diff(a, z).toFixed(2), dm = diff(a, mid).toFixed(2);
  const ok = p.frames > 0 && Math.abs(p.duration - piece.duration) < 0.2 &&
    Number(d) > 0.05;
  return `${ok ? "PASS" : "FAIL"} ${id}-${lang} ${p.width}x${p.height} ` +
    `${p.frames} frames ${p.duration.toFixed(2)} s start-to-end ${d} ` +
    `start-to-mid ${dm}`;
}

mkdirSync(OUT, { recursive: true });
const lines: string[] = [];
for (const id of PRESET_IDS) {
  for (const lang of ["en", "ar"] as const) {
    const l = await one(id, lang);
    console.log(l);
    lines.push(l);
  }
}
writeFileSync(`${OUT}/results.txt`, lines.join("\n") + "\n");
if (lines.some((l) => l.startsWith("FAIL"))) process.exit(1);
