#!/usr/bin/env node
// Rival pictures are never committed (LEDGER 4mg). This lists, makes again
// and hashes them from org/visual-evidence.json.
//   node tools/visual-recapture.mjs --dry [--only id]   list the jobs
//   node tools/visual-recapture.mjs [--only id]         capture them again
//   node tools/visual-recapture.mjs --hash              write the sha256 list
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const LIST = 'lab/w-visual-evidence/shots.sha256';
const NAMES = ['desktop-first', 'desktop-full', 'phone-first', 'phone-full'];

/** One job per page of every entry that was captured by us. */
export function jobs(ev, only = null) {
  const out = [];
  for (const e of ev.entries) {
    if (e.notSeen || (only && e.id !== only)) continue;
    for (const pg of e.pages) {
      const pics = pg.pictures.filter((p) => typeof p === 'string'
        && !p.startsWith('lab/owner-captures'));
      if (!pics.length) continue;
      out.push({ id: e.id, kind: pg.kind ?? pg.label, url: pg.url, pics });
    }
  }
  return out;
}

/** "<64 hex>  <path>" lines for every picture and clip we hold. */
export function shaLines(files, read = (f) => fs.readFileSync(f)) {
  return files.sort().map((f) => `${crypto.createHash('sha256')
    .update(read(f)).digest('hex')}  ${f}`);
}

/** Paths of our own pictures and recordings that the evidence names. */
export function namedFiles(ev, exists = fs.existsSync) {
  const set = new Set();
  for (const e of ev.entries) {
    for (const pg of e.pages) {
      for (const p of pg.pictures) if (typeof p === 'string') set.add(p);
    }
    for (const a of Object.values(e.aspects ?? {})) {
      for (const p of a.pictures ?? []) if (typeof p === 'string') set.add(p);
      if (a.video && !a.video.startsWith('lab/owner-captures')) {
        set.add(a.video);
      }
    }
  }
  return [...set].filter((f) => exists(f));
}

function recapture(j) {
  const tmp = fs.mkdtempSync('/tmp/recapture-');
  const r = spawnSync('node', ['--import', 'tsx', 'tools/capture.mjs',
    j.url, '--out', tmp], { stdio: 'inherit' });
  if (r.status !== 0) return false;
  for (const p of j.pics) {
    const n = NAMES.find((x) => p.endsWith(`${x}.webp`));
    if (!n) continue;
    fs.mkdirSync(path.dirname(p), { recursive: true });
    spawnSync('convert', [`${tmp}/${n}.png`, '-resize', '1000x>',
      '-quality', '60', p], { stdio: 'inherit' });
  }
  return true;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2);
  const ev = JSON.parse(fs.readFileSync('org/visual-evidence.json', 'utf8'));
  const only = a.includes('--only') ? a[a.indexOf('--only') + 1] : null;
  if (a.includes('--hash')) {
    const ours = namedFiles(ev).filter((f) => f.startsWith(
      'lab/w-visual-evidence/'));
    const lines = shaLines(ours);
    fs.writeFileSync(LIST, `${lines.join('\n')}\n`);
    console.log(`${lines.length} files hashed into ${LIST}`);
  } else {
    const js = jobs(ev, only);
    console.log(`${js.length} pages to capture`);
    if (!a.includes('--dry')) for (const j of js) recapture(j);
  }
}
