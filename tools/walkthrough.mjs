#!/usr/bin/env node
// Turn a client's real screens into a branded walkthrough reel
// (LEDGER 4pb): the code template of packages/motion-html, the input
// is sheet A of docs/standards/video-sheets.md as a JSON spec.
//   node tools/walkthrough.mjs <spec.json> --brand <brand.json>
//     [--out file.mp4] [--sounds dir] [--silent]
//     [--quality draft|looks|delivery] [--derive-cues] [--check]
//     [--own sha256,sha256]
// A spec is checked against the reference notes (LEDGER 4pk): one that
// copies a note is refused; --own lists notes of the client's own films.
// --check only checks the spec: every rule of the sheet, no render.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const USAGE = 'usage: walkthrough.mjs <spec.json> --brand <brand.json> '
  + '[--out file.mp4] [--sounds dir] [--silent] '
  + '[--quality draft|looks|delivery] [--derive-cues] [--check] '
  + '[--own sha256,sha256]';
const FLAGS = ['--brand', '--out', '--sounds', '--quality', '--own'];

export function parseArgs(argv) {
  const o = { flags: new Set() };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (FLAGS.includes(a)) o[a.slice(2)] = argv[++i];
    else if (a.startsWith('--')) o.flags.add(a);
    else o.spec = a;
  }
  return o;
}

export function problems(o) {
  const bad = [];
  if (!o.spec) bad.push('give a spec file');
  if (!o.brand) bad.push('give --brand <brand.json>');
  const check = o.flags.has('--check');
  if (!check && !o.out) bad.push('give --out <file.mp4> (or --check)');
  if (!check && !o.sounds && !o.flags.has('--silent')) {
    bad.push('give --sounds <library folder>, or --silent');
  }
  if (o.quality && !['draft', 'looks', 'delivery'].includes(o.quality)) {
    bad.push('--quality takes draft, looks or delivery');
  }
  return bad;
}

async function main(argv) {
  const o = parseArgs(argv);
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(USAGE);
    return 0;
  }
  const bad = problems(o);
  if (bad.length) {
    console.error(`${bad.join('; ')}\n${USAGE}`);
    return 2;
  }
  const { register } = await import('tsx/esm/api');
  register();
  const here = path.dirname(fileURLToPath(import.meta.url));
  const m = await import(pathToFileURL(path.join(here,
    '../packages/motion-html/src/index.ts')).href);
  const spec = JSON.parse(readFileSync(o.spec, 'utf8'));
  const brand = JSON.parse(readFileSync(o.brand, 'utf8'));
  if (o.flags.has('--derive-cues')) {
    spec.audio = { bed: 'foley', cues: m.marketingDeriveCues(spec) };
  }
  const { allNotes } = await import('./lib/note-overlap.mjs');
  const { SECTIONS } = await import('./lib/motion-notes.mjs');
  const notes = { notes: allNotes(), sections: SECTIONS,
    own: o.own ? o.own.split(',') : [] };
  try {
    const t = m.brandTokens.parse(brand);
    const piece = m.marketingWalkthrough(t, spec, undefined, notes);
    console.log(`ok: ${piece.format} ${spec.lang} ${spec.device}, `
      + `${piece.duration} s, ${spec.choreography.beats.length} beats, `
      + `${spec.audio.cues.length} sound cues`);
    if (o.flags.has('--check')) return 0;
    await m.marketingRenderWalkthrough(brand, spec, { out: o.out, notes,
      ...(o.sounds ? { sounds: o.sounds } : {}),
      silent: o.flags.has('--silent'),
      quality: o.quality ?? 'looks' });
    console.log(`wrote ${o.out}`);
    return 0;
  } catch (e) {
    console.error(e.message);
    return 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main(process.argv.slice(2));
}
