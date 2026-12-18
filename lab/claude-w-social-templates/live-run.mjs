// Live run (LEDGER 4kg, 4nt): four made-up UAE businesses, every
// family of their sector, a carousel, a story and a post, English and
// Arabic, through the real makePiece (stills) with the templates, and
// the old path (text band over the picture) for the before pictures.
// Pictures: made through the metered route in an INT job folder.
// Usage: node --import tsx live-run.mjs <out-dir> <photos-dir>
//   [family | families | before]   (none: everything)
import fs from "node:fs";
import path from "node:path";
import { costPiece } from "../../packages/spec-cost/src/index.ts";
import { localOcr, makePiece, ocrReady, recordedJudge, recordedRefs,
  recordedSound, recordedTakes, recordedVoice, soundCosts, takeCost }
  from "../../packages/piece-make/src/index.ts";
import { MARKETING_FAMILIES } from
  "../../packages/social-templates/src/index.ts";
import { CLIENTS } from "./clients.mjs";

const [out, photos, only] = process.argv.slice(2);
const font = path.resolve(import.meta.dirname, "../../packages/brand-kit/"
  + "fonts/NotoSansArabic-Bold.ttf");
const SET = { hourlyRateAed: 120, rate: 0.9 };
const NET = { carousel: "instagram.carousel-item",
  story: "instagram.story-image", picture: "instagram.feed-image" };
const SIZE = { carousel: [1080, 1350], story: [1080, 1920],
  picture: [1080, 1350] };

const beats = (rows) => rows.map((r, i) => ({ t: i, picture: `slide ${i + 1}`,
  voice: "", text: r.headline }));
function specOf(id, kind, rows, lang) {
  return { id, kind, durationS: null, slides: kind === "picture" ? null
    : rows.length, hook: rows[0].headline, cover: "cover", languages: [lang],
  voice: null, music: false, beats: beats(rows) };
}

/** Pictures from the made photos, by index and ratio; no charge here:
 * the picture cost is the metered job's (usage.jsonl). */
const pictures = (client, kind) => ({ async picture(r, dir) {
  const k = kind === "story" ? "916" : "45";
  // a post, a carousel and a story start on different pictures
  const at = { picture: 0, carousel: 1, story: 2 }[kind] ?? 0;
  const f = path.join(photos,
    `${client.photo}-${((r.index + at) % 3) + 1}-${k}.jpg`);
  const to = path.join(dir, `raw-${r.index}.jpg`);
  fs.copyFileSync(f, to);
  // the tag of the business the picture was made for travels with it
  fs.copyFileSync(`${f}.business`, `${to}.business`);
  return { file: to, costAedMicros: 0 };
} });

function seams(spec, sheet, client, kind, o = {}) {
  const sound = soundCosts(spec, sheet);
  return { takes: recordedTakes({ cost: takeCost(spec, sheet, SET.rate) }),
    voice: recordedVoice(sound), sound: recordedSound(sound),
    pictures: pictures(client, kind), judge: recordedJudge(9),
    ...(ocrReady() ? { ocr: localOcr } : {}), ...o };
}

const motionBrand = (c) => ({ name: c.brand.name, colours: {
  ground: c.brand.colours.ground, ink: c.brand.colours.ink,
  accent: c.brand.colours.accent },
fonts: { display: "Noto Sans Arabic", body: "Noto Sans Arabic",
  files: [{ family: "Noto Sans Arabic", file: font, weight: 700 }] } });

async function one(c, kind, lang, family, before) {
  const rows = kind === "picture" ? [c[lang].post]
    : kind === "story" ? c[lang].story : c[lang].car;
  const id = `${before ? "old" : family}-${c.photo}-${kind}-${lang}`;
  const spec = specOf(id, kind, rows, lang);
  const sheet = costPiece(spec, { ...SET, network: NET[kind] });
  const dir = path.join(out, before ? "before" : family, `${kind}-${lang}`);
  fs.mkdirSync(dir, { recursive: true });
  const [w, h] = SIZE[kind];
  const refs = { network: NET[kind], brand: motionBrand(c), rate: SET.rate,
    route: "ffmpeg", work: dir, comparison: recordedRefs(kind === "story"
      ? "picture" : kind, w, h),
    ...(before ? {} : { social: { sector: c.sector, clientKey: c.photo,
      family, proof: true, brand: c.brand,
      business: c.brand.name, slides: rows.map(({ headline, ...r }) => r) } }) };
  const t0 = Date.now();
  const r = await makePiece(spec, sheet, refs, seams(spec, sheet, c, kind));
  const ms = Date.now() - t0;
  const line = r.ok ? `ok   ${id}: ${r.files.length} file(s) ${r.width}x`
    + `${r.height}, gate ${r.gate.pass ? "pass" : "REFUSED"}, ${ms} ms`
    : `STOP ${id}: ${r.stage}: ${r.reason} ${r.fixes}`;
  console.log(line);
  if (r.ok) for (const l of r.log) if (/readback|laid by/.test(l.step
    + l.note)) console.log(`       ${l.step}: ${l.note}`);
  return r;
}

const jobs = [];
for (const c of Object.values(CLIENTS)) {
  const fams = MARKETING_FAMILIES.filter((f) => f.sector === c.sector).filter((f) => !only
    || only === "families" || f.id === only);
  for (const f of only === "before" ? [] : fams) for (const lang of
    ["en", "ar"]) {
    for (const kind of ["carousel", "story", "picture"]) {
      jobs.push(() => one(c, kind, lang, f.id, false));
    }
  }
  if (!only || only === "before") for (const lang of ["en", "ar"]) {
    for (const kind of ["carousel", "story", "picture"]) {
      jobs.push(() => one(c, kind, lang, "", true));
    }
  }
}
const bad = [];
for (const j of jobs) {
  const r = await j();
  if (!r.ok) bad.push(r.id);
}
console.log(`\n${jobs.length} pieces, ${bad.length} stopped`
  + (bad.length ? `: ${bad.join(", ")}` : ""));
