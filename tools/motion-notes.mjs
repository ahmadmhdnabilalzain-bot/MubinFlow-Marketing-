#!/usr/bin/env node
// LEDGER 4or, 4os: Gemini Flash watches each video and writes what
// happens; code measures the figures; both are stored in
// org/motion-notes/<sha256 of the video>.json for a judge to read.
//   node tools/motion-notes.mjs <video> [video ...] [--cap usd]
//     [--jobs-root dir] [--redo] [--measure-only] [--voice]
//   --voice adds the speech-to-text part to a film's existing note.
//   node tools/motion-notes.mjs --sector <id> [--cap usd]   (4pf: the
//     sector's reference videos that have no note, once each)
// Run with NODE_USE_ENV_PROXY=1 (the relay's key comes by the proxy).
// A video that has a valid note is skipped (--redo asks again). One
// that falls short after the asks is reported and exits 3; never used.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  addVoice, describeVideo, MOTION_JOB, MOTION_ROLE, MOTION_USE,
} from './lib/motion-gemini.mjs';
import { measureVideo } from './lib/motion-measure.mjs';
import { hashOf, noteProblems, readNote } from './lib/motion-notes.mjs';
import { jobDir, nowUae, readCap, writeCap } from './lib/usage.mjs';
import { assertStudyWatch } from './lib/film-watch-hold.mjs';
import { ensureSectorNotes, refusal } from './lib/sector-notes.mjs';

const VALUE = new Set(['--cap', '--jobs-root', '--sector']);

export function parseArgs(argv) {
  const a = { files: [], redo: false, measureOnly: false, voice: false };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (VALUE.has(t)) {
      if (!argv[i + 1]) throw new Error(`${t} needs a value`);
      a[t.slice(2).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = argv[++i];
    } else if (t === '--redo') a.redo = true;
    else if (t === '--measure-only') a.measureOnly = true;
    else if (t === '--voice') a.voice = true;
    else if (t.startsWith('--')) throw new Error(`unknown option ${t}`);
    else a.files.push(t);
  }
  if (a.files.length === 0 && !a.sector) {
    throw new Error('give at least one video, or --sector');
  }
  return a;
}

function prepare(a, env) {
  const root = a.jobsRoot ?? env.MF_JOBS_ROOT;
  if (!root) throw new Error('set MF_JOBS_ROOT or --jobs-root');
  const dir = jobDir(root, MOTION_JOB);
  fs.mkdirSync(dir, { recursive: true });
  if (a.cap !== undefined) writeCap(dir, Number(a.cap));
  if (readCap(dir) === null) throw new Error('no cap: give --cap usd');
  return { job: MOTION_JOB, step: 'describe', role: MOTION_ROLE,
    use: MOTION_USE,
    service: 'pictures-and-video', root };
}

async function one(file, a, usage) {
  const hash = hashOf(new Uint8Array(fs.readFileSync(file)));
  const have = readNote(hash);
  if (have && !a.redo && noteProblems(have).length === 0) {
    return { file, hash, status: 'kept', words: have.words };
  }
  assertStudyWatch();
  const r = await describeVideo(file, { usage, date: nowUae() });
  if (r.note) {
    return { file, hash, status: 'written', words: r.note.words,
      asks: r.asks, refused: r.refused };
  }
  return { file, hash, status: 'short', asks: r.asks,
    problems: r.problems, refused: r.refused };
}

export async function main(argv, env = process.env) {
  const a = parseArgs(argv);
  if (a.measureOnly) {
    for (const f of a.files) {
      console.log(`${path.basename(f)} ${JSON.stringify(measureVideo(f))}`);
    }
    return 0;
  }
  const why = refusal(a.files, a.sector);
  if (why) throw new Error(`refused (LEDGER 4pf): ${why}`);
  const usage = prepare(a, env);
  if (a.voice) {
    for (const f of a.files) {
      const n = await addVoice(f, { usage });
      console.log(`${path.basename(f)}: ${n ? `voice ${n.voiceLanguage}`
        + (n.arabicVoice ? `, ${n.arabicVoice.length} Arabic words` : '')
        : 'no sound or no note'}`);
    }
    return 0;
  }
  if (a.sector) {
    const r = await ensureSectorNotes(a.sector, { usage, date: nowUae() });
    console.log(`sector ${a.sector}: described ${r.described.length} `
      + `(${r.described.join(', ')}), already noted ${r.kept.length}`);
  }
  let short = 0;
  for (const f of a.files) {
    const r = await one(f, a, usage);
    const name = `${path.basename(path.dirname(f))}/${path.basename(f)}`;
    console.log(`${name}: ${r.status}, ${r.words ?? 0} words`
      + (r.asks ? `, ${r.asks} ask(s)` : '') + ` (${r.hash.slice(0, 12)})`);
    for (const [i, p] of (r.refused ?? []).entries()) {
      console.log(`  ask ${i + 1} refused: ${p.join('; ')}`);
    }
    if (r.status === 'short') {
      short++;
      for (const p of r.problems) console.log(`  not used: ${p}`);
    }
  }
  return short > 0 ? 3 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((c) => { process.exitCode = c; },
    (e) => { console.error(e.message); process.exitCode = 1; });
}
