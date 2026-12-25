#!/usr/bin/env node
// Dry run of the effects craft (docs/briefs/w-craft-pack.md, slice
// cgi-vfx): two realistic UAE briefs go through the coded generated-film
// flow (refusal, plan, look, shots) on fake doors. No model is called and
// nothing is spent. Writes docs/verification/craft-cgi-vfx.txt.
//   node tools/craft-cgi-vfx-dry-run.mjs [--out file]
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { filmRefusal } from './lib/social-genfilm-plan.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { fakePorts } from './lib/genfilm-fakes.mjs';

const root = path.resolve(import.meta.dirname, '..');
const pack = path.join(root, 'skills/media-generation');

const BRIEFS = [
  { name: 'cafe in Dubai: cardamom latte reel (12 s)',
    film: { shots: [
      { scene: 'A thin stream of coffee pours into a glass cup on a '
        + 'marble counter, small ripples spread, warm light from the '
        + 'left, the cup keeps its pattern', seconds: 5 },
      { scene: 'The same cup on the marble counter, still, with thin '
        + 'steam rising, a slow push-in', seconds: 4 },
      { scene: 'Plain marble counter with clean empty space for the '
        + 'title, soft window light', seconds: 3 }] } },
  { name: 'real estate in Dubai: tower launch film (18 s)',
    film: { shots: [
      { scene: 'The photograph of the empty plot at golden hour, with '
        + 'the site hoarding removed, a slow push-in', seconds: 4 },
      { scene: 'The plot picture extended upward with warm sky and a '
        + 'soft skyline in haze, a slow slide to the right', seconds: 6 },
      { scene: 'The developer\'s render of the tower in low warm sun, a '
        + 'slow push-in, space left for the impression label',
      seconds: 5 }] } },
];
const REFUSED = [
  { name: 'refused: two effects in one shot',
    film: { shots: [{ scene: 'Coffee pours while steam and dust rise '
      + 'around the cup', seconds: 4 }] } },
  { name: 'refused: a promised result',
    film: { shots: [{ scene: 'A clinic smile with a before and after '
      + 'of whitened teeth', seconds: 4 }] } },
];

/** Every rule id the pack's cgi files define. */
function packIds() {
  const ids = new Set();
  for (const f of fs.readdirSync(pack).filter((n) => /^cgi-/.test(n))) {
    const t = fs.readFileSync(path.join(pack, f), 'utf8');
    for (const m of t.matchAll(/\*\*([A-Z]\d+)\.[*\s]/g)) ids.add(m[1]);
  }
  return ids;
}

async function runOne(b, ids, out) {
  out.push(`\n== ${b.name}`);
  const faults = filmRefusal(b.film);
  out.push(`refusal: ${faults.length ? faults.join(' | ') : 'none'}`);
  const log = [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'craft-'));
  const r = await makeGenFilm({ w: { film: b.film }, plate: Buffer.from(
    'plate'), id: 'dry', dir, d: fakePorts(log) });
  if (r.error) throw new Error(r.error);
  const prompts = log.filter((l) => l.name === 'shot')
    .map((l) => l.arg.prompt);
  r.shots.forEach((s, i) => {
    const c = s.look.craft;
    out.push(`shot ${i + 1} (${s.seconds} s): asked: ${s.look.asked}`);
    out.push(`  added by the look step: ${s.look.added.join(', ') || '-'}`);
    out.push(`  prompt sent to the (fake) door: ${prompts[i]}`);
    out.push(`  craft lines named: ${c ? c.lines.join(' ') : '(none: no '
      + 'effect asked)'}`);
    if (c) {
      const gone = c.lines.filter((id) => !ids.has(id));
      out.push(`  every line is in the pack: ${gone.length ? `NO: ${
        gone}` : 'yes'}`);
    }
  });
  const calls = log.map((l) => l.name);
  out.push(`calls on fake doors: ${calls.join(', ')}`);
  out.push('model calls: 0; spend: 0 (fake doors)');
}

const outFile = process.argv.includes('--out')
  ? process.argv[process.argv.indexOf('--out') + 1]
  : path.join(root, 'docs/verification/craft-cgi-vfx.txt');
const out = ['Dry run of the effects craft, slice cgi-vfx',
  `date: ${new Date().toISOString().slice(0, 10)}`,
  'flow: filmRefusal -> planShots -> looksOf (craft lines) -> shots, '
  + 'on fake doors (tools/lib/genfilm-fakes.mjs)'];
const ids = packIds();
out.push(`pack rule ids found: ${ids.size}`);
for (const b of BRIEFS) await runOne(b, ids, out);
for (const b of REFUSED) {
  const f = filmRefusal(b.film);
  out.push(`\n== ${b.name}`, `refusal: ${f.join(' | ') || 'NONE'}`,
    `refused before any call: ${f.length > 0 ? 'yes' : 'NO'}`);
}
fs.writeFileSync(outFile, `${out.join('\n')}\n`);
console.log(out.join('\n'));
