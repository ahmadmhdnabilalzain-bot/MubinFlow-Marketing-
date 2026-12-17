// LEDGER 4ni: nothing of Aceternity UI is copied (its free components
// carry no licence). Looks for their file names and component names in
// our source, and for shadcn/ui files without its notice.
import fs from 'node:fs';
import path from 'node:path';

/** File names of their free effects. */
export const THEIR_FILES = [/3d-card/i, /background-beams/i,
  /3d-marquee/i, /wobble-card/i, /apple-cards-carousel/i,
  /cards-carousel/i];
/** Names that are theirs in the source. */
export const THEIR_NAMES = [/\bCardContainer\b/, /\bCardBody\b/,
  /\bCardItem\b/, /\bBackgroundBeams\b/, /\bThreeDMarquee\b/,
  /\bWobbleCard\b/, /\bAppleCardsCarousel\b/, /\bBeamsCollision\b/];
const SKIP = new Set(['node_modules', '.git', 'lab', 'dist', '.check']);
const CODE = /\.(ts|tsx|mjs|js|jsx|css|html|json)$/;

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out); else out.push(f);
  }
  return out;
}

/** Faults: a file or a name of theirs in `dirs` under `root`. */
export function aceternityFaults(root, dirs, skip = []) {
  const bad = [];
  for (const d of dirs) {
    const base = path.join(root, d);
    if (!fs.existsSync(base)) continue;
    for (const f of walk(base, [])) {
      const rel = path.relative(root, f);
      if (skip.includes(rel)) continue;
      if (THEIR_FILES.some((r) => r.test(path.basename(f)))) {
        bad.push(`${rel}: file name is Aceternity's`);
      }
      if (!CODE.test(f)) continue;
      const text = fs.readFileSync(f, 'utf8');
      for (const r of THEIR_NAMES) {
        if (r.test(text)) bad.push(`${rel}: uses ${r.source}`);
      }
    }
  }
  return bad;
}

/** Faults: shadcn/ui files in `ui` with no notice beside them. */
export function shadcnFaults(root) {
  const ui = path.join(root, 'packages/site-ui/ui');
  if (!fs.existsSync(ui) || fs.readdirSync(ui).length === 0) return [];
  const bad = [];
  const note = path.join(root, 'packages/site-ui/NOTICE.md');
  const lic = path.join(root, 'packages/site-ui/LICENCE.shadcn-ui.md');
  const n = fs.existsSync(note) ? fs.readFileSync(note, 'utf8') : '';
  if (!/shadcn/i.test(n) || !/MIT/.test(n)) bad.push('NOTICE.md lacks it');
  const l = fs.existsSync(lic) ? fs.readFileSync(lic, 'utf8') : '';
  if (!/MIT License/.test(l) || !/Copyright \(c\) 2023 shadcn/.test(l)) {
    bad.push('the MIT licence text of shadcn/ui is missing');
  }
  return bad;
}
