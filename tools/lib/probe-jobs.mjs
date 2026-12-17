// Probe ("aspect") pictures named in the visual evidence: the file
// tools/visual-probe.mjs writes for each short code in `pb-<code>.webp`.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

export const PROBE_FILES = {
  mdc: 'menu-desktop-closed.png', mdo: 'menu-desktop-open.png',
  mpo: 'menu-phone-open.png', fd: 'footer-desktop.png',
  fp: 'footer-phone.png', hv: 'hover-cta.png' };

/** The probe code a picture path stands for, or null. */
export function probeCode(p) {
  const m = /\/pb-([a-z]+)\.webp$/.exec(p);
  return m && PROBE_FILES[m[1]] ? m[1] : null;
}

/** One job per entry that has probe pictures missing on disk. */
export function probeJobs(ev, exists = fs.existsSync, only = null) {
  const out = [];
  for (const e of ev.entries) {
    if (e.notSeen || (only && e.id !== only)) continue;
    const set = new Set();
    for (const a of Object.values(e.aspects ?? {})) {
      for (const p of a.pictures ?? []) {
        if (typeof p === 'string' && probeCode(p) && !exists(p)) set.add(p);
      }
    }
    const url = e.url ?? e.pages?.[0]?.url;
    if (set.size && url) out.push({ id: e.id, url, pics: [...set] });
  }
  return out;
}

/** Convert the probe files a folder holds into the job's paths. */
export function placeProbe(j, dir, convert, exists = fs.existsSync) {
  let n = 0;
  for (const p of j.pics) {
    const src = path.join(dir, PROBE_FILES[probeCode(p)]);
    if (exists(src) && convert(src, p)) n += 1;
  }
  return n;
}

/** Run visual-probe.mjs for a page into a folder (async, so a pool
 * of them really runs side by side). */
export function runProbe(url, out) {
  return new Promise((resolve) => {
    const c = spawn('node', ['--import', 'tsx', 'tools/visual-probe.mjs',
      url, '--out', out], { stdio: ['ignore', 'pipe', 'pipe'] });
    let buf = '';
    const t = setTimeout(() => c.kill(), 300000);
    for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { buf += d; });
    c.on('close', (code) => {
      clearTimeout(t);
      const last = buf.trim().split('\n').slice(-1)[0];
      resolve({ ok: code === 0 && !/^failed/.test(last),
        why: last.slice(0, 160) });
    });
  });
}
