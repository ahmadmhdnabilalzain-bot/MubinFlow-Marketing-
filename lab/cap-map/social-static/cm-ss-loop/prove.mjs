// Live proof for cm-ss-loop: real slides from the real set renderer
// become looping posts. Run from the repo root:
//   node --import tsx lab/cap-map/social-static/cm-ss-loop/prove.mjs
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { marketingRenderSet }
  from "../../../../packages/social-templates/src/index.ts";
import { brandTokens, postLoop, renderPiece, probe, sample, diff,
  saveFrame, makeGif, makeLoopMp4, LOOP_CAP_BYTES }
  from "../../../../packages/motion-html/src/index.ts";

const out = new URL("./out/", import.meta.url).pathname;
fs.mkdirSync(out, { recursive: true });
const font = (f) => new URL(
  `../../../../packages/brand-kit/fonts/${f}`, import.meta.url).pathname;
const colours = { ground: "#fbf4e8", ink: "#2a1b12", accent: "#c4541a" };
const brand = { name: "Khaleej Bites", handle: "@khaleejbites.ae", colours };
const tok = (fam, file) => brandTokens.parse({ name: brand.name, colours,
  fonts: { display: fam, body: fam, files: [{ family: fam, weight: 700,
    file: font(file) }] } });
const log = [];
const cases = [
  { id: "en-poster", lang: "en", family: "poster",
    slide: { copy: { headline: "Fresh luqaimat, every Friday",
      kicker: "Dubai", cta: "Order today" } },
    line: "Order today", accent: [1], tok: tok("Noto Sans Arabic",
      "NotoSansArabic-Bold.ttf") },
  { id: "ar-hearth", lang: "ar", family: "hearth",
    slide: { copy: { headline: "لقيمات طازجة كل جمعة", kicker: "دبي",
      cta: "اطلب الآن" } },
    line: "اطلب الآن من دبي", accent: [2], tok: tok("Noto Sans Arabic",
      "NotoSansArabic-Bold.ttf") },
];
for (const c of cases) {
  const dir = `${out}${c.id}/`;
  fs.mkdirSync(dir, { recursive: true });
  await marketingRenderSet({ kind: "post", shape: "1:1", lang: c.lang,
    family: c.family, brand, slides: [c.slide], proof: true },
  `${dir}slide`, { ext: "png", allowSpill: true });
  const png = `${dir}slide/slide-1.png`;
  const mp4 = `${dir}loop.mp4`;
  await renderPiece(postLoop(c.tok, { headline: c.line, image: png,
    accentWords: c.accent, duration: 4 }), c.tok,
  { out: mp4, format: "1:1", quality: "looks", work: `${dir}work` });
  const info = probe(mp4);
  const first = sample(mp4, 0), last = sample(mp4, (info.frames - 1) / 30);
  const mid = sample(mp4, 2);
  for (const [n, t] of [["first", 0], ["early", 1], ["mid", 2],
    ["last", (info.frames - 1) / 30]]) saveFrame(mp4, t, dir, `${n}.png`);
  const gif = makeGif(mp4, `${dir}loop.gif`, { width: 1080 });
  const m3 = makeLoopMp4(mp4, `${dir}loop-x3.mp4`);
  const g = probe(gif.out);
  log.push(`${c.id}: ${info.width}x${info.height} ${info.frames} frames ` +
    `${info.duration.toFixed(2)}s; first-vs-last diff ` +
    `${diff(first, last).toFixed(3)}, first-vs-mid ` +
    `${diff(first, mid).toFixed(3)}`);
  log.push(`  gif: ${gif.bytes} bytes (cap ${LOOP_CAP_BYTES}) ` +
    `${gif.width}px ${gif.fps}fps ${gif.colours} colours, ` +
    `${gif.attempts} attempt(s), ${g.frames} frames`);
  log.push(`  mp4 x3: ${m3.bytes} bytes, ` +
    `${probe(m3.out).duration.toFixed(2)}s; loop mp4: ` +
    `${fs.statSync(mp4).size} bytes`);
}
log.push("spend: USD 0 (no fal call; slides from our own renderer)");
fs.writeFileSync(`${out}run.txt`, log.join("\n") + "\n");
console.log(log.join("\n"));
