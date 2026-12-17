// Recaptures the app group (appui) for the judge of the phone as a
// person scrolls it (LEDGER 4nt, unit w-judge-scroll): each appui
// reference's page at 390 x 844 through tools/capture.mjs's own
// capture (--scroll-set), the media into refs/<id>/ (untracked; they
// go to the private references repository, LEDGER 4mg, 4nx), their
// hashes into refs.sha256, and the entry's phone aspect filed with the
// set in order (`phoneSet`). A reference that cannot be captured keeps
// its phone aspect as it was, absent with its reason.
//   node --import tsx lab/w-judge-scroll/recapture-appui.mjs [--only id]
//     [--file-only]     (file the evidence from refs/ already captured)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { capture } from '../../packages/web-capture/src/index.ts';

const EV = 'org/visual-evidence.json';
const OUT = 'lab/w-judge-scroll/refs';
const a = process.argv.slice(2);
const only = a.includes('--only') ? a[a.indexOf('--only') + 1] : null;
const ev = JSON.parse(fs.readFileSync(EV, 'utf8'));
const mine = ev.entries.filter((e) => e.id.startsWith('appui-')
  && !e.notSeen && (!only || e.id === only));
/** appui-linear is held in refs/linear/: short paths keep the evidence
 * file's lines under 80 characters. */
const dirOf = (e) => path.join(OUT, e.id.replace(/^appui-/, ''));
const sha = (f) => crypto.createHash('sha256')
  .update(fs.readFileSync(f)).digest('hex');

async function shoot(e) {
  const r = await capture(e.url, { out: dirOf(e),
    phoneOnly: true, scrollSet: true, seconds: 150 });
  if (!r.ok) return { why: `${r.status}: ${r.why}` };
  const v = r.manifest.views.find((x) => x.scroll);
  return v ? { view: v, notes: r.manifest.notes }
    : { why: 'the capture gave no phone set' };
}

function file(e, view) {
  const parts = view.scroll.parts.map((p) => ({ kind: p.kind,
    label: p.label.replace(/\s+/g, ' ').slice(0, 30), path: `${dirOf(e)}/${p.file}` }));
  const k = (n) => parts.filter((p) => p.kind === n).length;
  const s = view.scroll;
  e.aspects.phone = { pictures: parts.map((p) => p.path),
    phoneSet: parts,
    notes: ['The public page at 390 x 844, as a person scrolls it:',
      `${k('viewport')} screens down ${view.pageHeightPx}px,`
      + ` ${k('strip')} strips, ${k('fold')} folds opened.`,
      `Found by structure: ${s.found.strips} snap strips,`
      + ` ${s.found.folds} closed folds; cap ${s.cap}.`,
      `Left out by the cap: ${s.left.viewports} screens,`
      + ` ${s.left.strips} strips, ${s.left.folds} folds.`] };
  return parts.map((p) => p.path);
}

const lines = [];
const report = [];
for (const e of mine) {
  const have = path.join(dirOf(e), 'manifest.json');
  let got;
  if (a.includes('--file-only') && fs.existsSync(have)) {
    const m = JSON.parse(fs.readFileSync(have, 'utf8'));
    got = { view: m.views.find((x) => x.scroll) };
  } else got = await shoot(e);
  if (!got.view) { report.push(`${e.id}: kept absent (${got.why})`);
    continue; }
  const files = file(e, got.view);
  for (const f of files) lines.push(`${sha(f)}  ${f}`);
  report.push(`${e.id}: ${files.length} pictures`);
}
const list = 'lab/w-judge-scroll/refs.sha256';
const keep = fs.existsSync(list) ? fs.readFileSync(list, 'utf8')
  .split('\n').filter(Boolean).filter((l) => !lines.some((n) =>
    n.split('  ')[1] === l.split('  ')[1])) : [];
fs.writeFileSync(list, [...keep, ...lines].sort().join('\n') + '\n');
fs.writeFileSync(EV, JSON.stringify(ev, null, 1) + '\n');
console.log(report.join('\n'));
