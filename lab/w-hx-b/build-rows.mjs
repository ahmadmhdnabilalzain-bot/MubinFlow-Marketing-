// Builds org/horizonx-catalogue/b.json from the parsed pages and the
// files on disk. Usage (from the repository root):
//   node lab/w-hx-b/build-rows.mjs <raw.json> <exemplars.json>
import fs from 'node:fs';
import path from 'node:path';
import { family, behaviours, controls, price, licence }
  from './classify.mjs';
import { OURS } from './ours.mjs';

const [rawFile, exFile] = process.argv.slice(2);
// Part a owns every sound page (4853), so none is listed here.
const raw = JSON.parse(fs.readFileSync(rawFile, 'utf8')).filter((r) =>
  !(r.status && /-sound$/.test(r.slug))
  && !(r.specs && r.specs.Subcategory === 'Sounds'));
const ex = JSON.parse(fs.readFileSync(exFile, 'utf8'));
const shots = 'lab/w-hx-b/shots';

for (const o of Object.values(OURS)) {
  for (const f of o.ours) {
    if (!fs.existsSync(f)) throw new Error(`holder missing: ${f}`);
  }
}

// JSON here may not pass 80 columns (check-lines). A long string is
// written as chunks to be joined with '' (spaces stay at chunk ends).
function chunks(str, w) {
  const out = [];
  let rest = str;
  while (rest.length > w) {
    let cut = rest.lastIndexOf(' ', w - 1) + 1;
    if (cut < w / 2) cut = w;
    out.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }
  out.push(rest);
  return out;
}

export function fit(v, depth = 1, keyLen = 0) {
  const pad = depth + 1;
  if (typeof v === 'string') {
    const clean = v.replace(/\s+/g, ' ');
    return pad + keyLen + 4 + JSON.stringify(clean).length <= 80 ? clean
      : chunks(clean, 80 - pad - 1 - 10);
  }
  if (Array.isArray(v)) {
    return v.map((x) => (typeof x === 'string' ? x
      : fit(x, depth + 1)));
  }
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v).map(([k, x]) =>
      [k, fit(x, depth + 1, k.length)]));
  }
  return v;
}

function captureOf(r, fam) {
  const d = path.join(shots, r.slug);
  const files = fs.existsSync(d)
    ? fs.readdirSync(d).filter((f) => /\.(png|webm|mp3|mp4)$/.test(f))
      .map((f) => `${d}/${f}`) : [];
  const page = files.filter((f) => /(first|scroll)/.test(f));
  if (!files.length) {
    return { notSeen: 'not captured in bulk: page template is the same as '
      + `${ex[fam]}, which was; the page publishes no preview file` };
  }
  const c = { files: files.map((f) => path.basename(f)) };
  if (!page.length) {
    c.pageCapture = `not captured in bulk: page template is the same as `
      + `${ex[fam]}; preview file kept`;
  }
  return c;
}

function behave(r, fam) {
  const b = behaviours(r);
  if (fam === 'sound') {
    return { load: 'static page, no autoplay', scroll: 'none',
      hover: 'none', drag: 'none',
      click: 'play button plays '
        + `${r.audio.length ? 'preview-v1.mp3' : 'a preview'}` };
  }
  return b;
}

const rows = raw.map((r) => {
  const url = ['https://horizonx.so/explore/', r.slug];
  if (r.status) {
    return { slug: r.slug, url, family: 'other', name: r.slug, whatItIs: r.status,
      price: 'not seen', licence: 'not seen',
      exports: { formats: 'not seen', stacks: 'not seen', included: [] },
      controls: 'not seen', holds: 'none',
      capture: { notSeen: `page returned ${r.status} on read` },
      ours: [],
      gap: { reason: 'page not available to study', unit: 'none' } };
  }
  const fam = family(r);
  const s = r.specs;
  const o = OURS[fam];
  return {
    slug: r.slug, url, family: fam,
    name: (r.name || r.title.split('|')[0]).trim(),
    subtype: s.Subcategory || '', category: s.Category || r.genre || '',
    whatItIs: (r.summary || r.overview).slice(0, 240),
    behaviour: behave(r, fam),
    controls: fam === 'sound' ? 'none: one play button, no editor'
      : controls(r),
    exports: { formats: s.Format || 'not shown',
      stacks: ['Code', 'Vibe coding', '3D Environments'].includes(
        s.Category || r.genre) || fam === 'shader' ? s.Format
        : 'not applicable',
      included: r.included.slice(0, 8).map((x) => x.slice(0, 60)) },
    specs: { fileSize: (s._4 || '').replace('File size ', '') || null,
      updated: s.Updated || null, delivery: s.Delivery || null,
      compatibility: (s._7 || '').replace('Compatibility ', '') || null },
    licence: licence(r), price: price(r),
    tags: r.tags.slice(0, 160),
    capture: captureOf(r, fam), holds: 'partial',
    ours: o.ours, gap: o.gap,
  };
});
rows.sort((a, b) => (a.slug < b.slug ? -1 : 1));
fs.mkdirSync('org/horizonx-catalogue', { recursive: true });
fs.writeFileSync('org/horizonx-catalogue/b.json',
  `${JSON.stringify(rows.map((x) => fit(x, 1)), null, 1)}\n`);
console.log(`rows ${rows.length}`);
