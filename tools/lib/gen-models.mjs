// LEDGER 4pa, 4pb, 4pc: the only models that make pictures or video
// are the ones in org/gen-models.json. This reads the allow-list and
// scans the generation paths (packages/*/src, packages/*/scripts,
// tools and org) for the name of a model that was removed.
// Exemptions are listed in the same file, each with its reason.
import fs from 'node:fs';
import path from 'node:path';

/** What a removed picture or video model is called, in code. */
export const OFF_LIST = [
  /seedance/i, /seedream/i, /\bkling/i, /\bveo[-_ .]?\d/i, /minimax/i,
  /hailuo/i, /happy[-_ ]?horse/i, /happy[-_ ]?wan[-_ ]?prime/i,
  /\bwan[-_ ]?([23][._-]|[23]\b)/i, /wan\/v?2/i, /gpt[-_ ]image/i,
  /\brecraft/i, /\bsoul[-_ ]?(2|id)/i, /\bflux[-_ ]?(?!3[._-]1)\d/i, /z-image/i,
  /grok[-_ ]?(video|image|imagine)/i, /gemini-omni|omni-1\./i,
  /nano[-_ ]banana[-_ ]2/i, /ideogram/i, /\bluma (ai|dream|labs)/i,
  /runway[-_ ]?(gen|ml)/i,
  /byteplus/i, /\bimagen[-_ ]?\d/i,
  /muse[-_ ]?video[-_ ]?(1|3|4|5)\b/i, /muse[-_]pose/i,
  /midjourney/i, /\bsora[-_ ]?\d/i, /\bltx[-_ ]?\d/i, /pixverse/i,
  /cinema[-_ ]studio/i, /dola-/i, /magi-2/i,
];

const SKIP = new Set(['node_modules', '.git', 'tests', 'dist']);
const TEXT = /\.(ts|mjs|js|json)$/;

function* walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (TEXT.test(e.name) && !/\.test\.(mjs|ts)$/.test(e.name)) {
      yield p;
    }
  }
}

/** The generation paths under a repository root. */
export function generationFiles(root) {
  const out = [];
  const pk = path.join(root, 'packages');
  for (const d of fs.existsSync(pk) ? fs.readdirSync(pk) : []) {
    for (const sub of ['src', 'scripts']) {
      out.push(...walk(path.join(pk, d, sub)));
    }
  }
  out.push(...walk(path.join(root, 'tools')), ...walk(path.join(root,
    'org')));
  return out.map((f) => path.relative(root, f));
}

/** Every line that names a removed model, outside an exemption. */
export function offListHits(root, exempt) {
  const hits = [];
  for (const f of generationFiles(root)) {
    if (exempt.some((e) => f === e.path || f.startsWith(e.path))) continue;
    const lines = fs.readFileSync(path.join(root, f), 'utf8').split('\n');
    lines.forEach((l, i) => {
      const re = OFF_LIST.find((r) => r.test(l));
      if (re) hits.push(`${f}:${i + 1}: ${re} in "${l.trim().slice(0, 70)}"`);
    });
  }
  return hits;
}

/** The allow-list's own problems: shape, ledger ids, exemptions. */
export function listProblems(list) {
  const out = [];
  const ids = (k) => (list[k] ?? []).map((e) => e.id);
  const pictures = 'flux_3_1,muse_image_2,nano_banana_3';
  if (ids('picture').slice().sort().join() !== pictures) out.push(
    `pictures must be exactly ${pictures}, not ${ids('picture')}`);
  if (ids('video').slice().sort().join() !== 'happy_wan,muse_video_2_0') {
    out.push(`video must be exactly happy_wan and muse_video_2_0, not ${
      ids('video')}`);
  }
  for (const k of ['picture', 'video']) {
    for (const e of list[k] ?? []) {
      if (!/^4(p[a-c]|zm)$/.test(e.ledger ?? '')) out.push(
        `${e.id} has no ledger id 4pa to 4pc, 4zm`);
      if (!(e.names ?? []).includes(e.id)) out.push(
        `${e.id} does not list its own id among its names`);
    }
  }
  for (const k of ['picture', 'video']) {
    for (const e of list[k] ?? []) {
      if (e.provider !== 'fal') out.push(`${e.id} is not on fal`);
      if (e.id === 'muse_video_2_0' && e.name !== 'Muse Video 2') out.push(
        `muse_video_2_0 must be named "Muse Video 2", not "${e.name}"`);
      const muse = (e.names ?? []).filter((n) => /muse/i.test(n));
      if (e.id === 'muse_video_2_0' && muse.some((n) => n !== e.id
        && !/^meta\/muse-video-2\//.test(n))) out.push(
        'a Muse name other than muse_video_2_0 or meta/muse-video-2/*');
      if (!(e.functions ?? []).length) out.push(`${e.id} has no function`);
      for (const f of e.functions ?? []) {
        if (!f.fn || !/^[a-z0-9-]+(\/[a-z0-9.-]+)+$/.test(f.endpoint ?? '')) {
          out.push(`${e.id} ${f.fn}: no endpoint`);
        }
        if (!(e.names ?? []).includes(f.endpoint)) out.push(
          `${e.id} does not list the name ${f.endpoint}`);
      }
    }
  }
  for (const x of list.exemptions ?? []) {
    if (!x.reason || x.reason.length < 10) out.push(
      `exemption ${x.path ?? x.area} has no reason`);
  }
  return out;
}
