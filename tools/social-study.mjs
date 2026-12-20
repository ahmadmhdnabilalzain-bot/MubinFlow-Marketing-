#!/usr/bin/env node
// The profile study step (LEDGER 4uk, 4um): reads one public business
// profile the way a person browsing would and files a study report.
// Chosen path, from the measured bake-off (docs/verification/social-
// study-bakeoff.md): collect logged out (no login, ever: 4rz); Sonnet
// reads the grid and posts; Gemini Flash watches each reel natively;
// Sonnet checks Gemini's on-screen text against sampled frames and
// writes the report. Nothing is written to the profile.
//   node tools/social-study.mjs --ig <handle> [--fb <page>] --out <dir>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { collectInstagram, collectFacebook } from
  './social-study-collect.mjs';
import { claudeRead, geminiVideo, sampleFrames } from
  './social-study-read.mjs';
import { STUDY, REEL } from './social-study-bakeoff.mjs';

const require = createRequire(import.meta.url);

export function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i].startsWith('--')) throw new Error(`bad argument ${argv[i]}`);
    o[argv[i].slice(2)] = argv[i + 1];
  }
  if (!o.ig || !o.out) throw new Error('needs --ig <handle> and --out <dir>');
  return o;
}

/** The cross-check task: Gemini's note against the frames. */
export function checkTask(note) {
  return 'Below is a note a video reader wrote about one reel, then '
    + 'frames of that reel every two seconds. List every on-screen text '
    + 'or number in the note that the frames contradict or cannot '
    + 'support, and correct it from the frames. Reply "no conflicts" if '
    + 'none.\n\nNOTE:\n' + note;
}

export function reportTask(parts) {
  return STUDY + '\n\nFurther material, already read for you:\n'
    + parts.map((p) => `--- ${p.title}\n${p.text}`).join('\n');
}

async function reels(dir, posts, log) {
  const parts = [];
  for (const [i, p] of posts.entries()) {
    const film = path.join(dir, `reel${i}.mp4`);
    if (!p.videoBytes || !fs.existsSync(film)) continue;
    const g = await geminiVideo({ task: REEL, film });
    log.push({ step: `watch reel${i}`, model: 'gemini-flash',
      seconds: g.seconds, error: g.error ?? null });
    if (!g.text) continue;
    const frames = sampleFrames(film, path.join(dir, `frames${i}`));
    const c = claudeRead({ task: checkTask(g.text), images: frames });
    log.push({ step: `check reel${i}`, model: 'sonnet',
      costUsd: c.costUsd, seconds: c.seconds });
    parts.push({ title: `Reel ${i + 1} (Gemini note)`, text: g.text },
      { title: `Reel ${i + 1} (frame check)`, text: c.text });
  }
  return parts;
}

export async function main(argv) {
  const a = parseArgs(argv);
  fs.mkdirSync(a.out, { recursive: true });
  const b = await require('playwright').chromium.launch();
  const log = [];
  const ig = await collectInstagram(b, a.ig, a.out);
  const fb = a.fb ? await collectFacebook(b, a.fb, a.out) : null;
  await b.close();
  const pics = ['grid.png', ...ig.posts.map((_, i) => `post${i}.png`)]
    .map((f) => path.join(a.out, f)).filter(fs.existsSync);
  const parts = await reels(a.out, ig.posts, log);
  if (fb) parts.push({ title: 'Facebook page plugin', text: fb.text });
  const r = claudeRead({ task: reportTask(parts), images: pics });
  log.push({ step: 'report', model: 'sonnet', costUsd: r.costUsd,
    seconds: r.seconds });
  fs.writeFileSync(path.join(a.out, 'study-report.md'), r.text);
  fs.writeFileSync(path.join(a.out, 'run-log.json'), JSON.stringify(
    { followers: ig.followers, posts: ig.posts.length, log }, null, 1));
  console.log(`study written to ${a.out}/study-report.md`);
  return 0;
}

if (process.argv[1] && import.meta.url.endsWith(
  path.basename(process.argv[1]))) {
  process.exitCode = await main(process.argv.slice(2));
}
