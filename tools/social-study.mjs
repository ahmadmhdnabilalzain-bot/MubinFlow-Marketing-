#!/usr/bin/env node
// The profile study step (LEDGER 4uk, 4um): reads one public business
// profile the way a person browsing would and files a study report.
// Path (docs/verification/social-study-bakeoff.md): collect logged out
// (never a login); Gemini Flash watches each reel twice and writes the
// 4ou/4oy sheet; Claude reads the still pictures, the sheets and the
// embed facts, and writes the report. No frames reach Claude (4ox):
// what Gemini says is kept as fact only where two passes agree or the
// embed holds it; the rest is marked unverified. Every call goes
// through the usage gateway (job INT-social-study, service
// social-content). Nothing is written to the profile.
//   node tools/social-study.mjs --ig <handle> [--fb <page>] --out <dir>
//     --category <sector> --city <client's city>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { collectInstagram, collectFacebook } from
  './social-study-collect.mjs';
import { askClaude, FAL_COSTS, falAsk, openJob, watchReel } from
  './social-study-read.mjs';
import { agree, sheetText } from './social-study-agree.mjs';
import { pickRivals } from './lib/rivals.mjs';

const require = createRequire(import.meta.url);

export const STUDY = 'You are the study analyst of a UAE social media '
  + 'agency. The material is the public face of one business profile, '
  + 'seen as a person browsing it would see it: still pictures, the '
  + 'public facts of each post, and for each reel a written sheet by a '
  + 'video reader. Write a study report with these headings: Facts '
  + '(followers, post count, and per piece: format, hook, on-screen '
  + 'text quoted exactly, language, likes); Hooks; Visual quality; '
  + 'Cadence and formats; What performs; Weaknesses; The bar we must '
  + 'beat. Never invent: say what you cannot see. State a claim about '
  + 'a reel as fact only if it is listed as kept; anything listed as '
  + 'unverified you may name only as unverified.';

export function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i].startsWith('--')) throw new Error(`bad argument ${argv[i]}`);
    o[argv[i].slice(2)] = argv[i + 1];
  }
  if (!o.ig || !o.out) throw new Error('needs --ig <handle> and --out <dir>');
  return o;
}

const RIVALS = new URL('../org/category-rivals.json', import.meta.url);

/** The rivals of this order, filed in its folder. With no stored entry
    for the client's city, the seat is handed the search itself. */
export function rivalStep({ category, city, out }) {
  if (!category || !city) throw new Error('needs --category and --city');
  const file = JSON.parse(fs.readFileSync(RIVALS, 'utf8'));
  const { entry, note } = pickRivals(file, category, city);
  const got = entry
    ? { category, city, accounts: entry.accounts }
    : { category, city, accounts: [], note,
      task: `Find and open five ${category} rivals in ${city}; file each `
        + 'here with the pages opened. Never invent one; if fewer '
        + 'exist, say so.' };
  fs.writeFileSync(path.join(out, 'rivals.json'),
    JSON.stringify(got, null, 1));
  return got;
}

export function reportTask(parts) {
  return `${STUDY}\n\nMaterial already read for you:\n`
    + parts.map((p) => `--- ${p.title}\n${p.text}`).join('\n');
}

/** The embed facts of one post, as text. */
export const factsOf = (p, i) => `Post ${i + 1}: likes ${p.likes ?? '?'}; `
  + `${p.caption}; start of caption: ${p.alt}`;

async function reels(dir, posts, ask, log) {
  const parts = [];
  for (const [i, p] of posts.entries()) {
    const film = path.join(dir, `reel${i}.mp4`);
    if (!p.videoBytes || !fs.existsSync(film)) continue;
    const [a, b] = [await watchReel(film, { askFn: ask }),
      await watchReel(film, { askFn: ask })];
    log.push({ step: `watch reel${i}`, problems: [...a.problems,
      ...b.problems] });
    const v = agree(a.note, b.note, factsOf(p, i));
    parts.push({ title: `Reel ${i + 1} sheet (Gemini)`,
      text: sheetText(a.note) },
    { title: `Reel ${i + 1} claims`, text: `KEPT: ${v.kept.join(' | ')}\n`
      + `UNVERIFIED: ${v.unverified.join(' | ')}` });
  }
  return parts;
}

const chromium = () => require('playwright').chromium.launch();

export async function main(argv, ask, launch = chromium) {
  const a = parseArgs(argv);
  fs.mkdirSync(a.out, { recursive: true });
  const rivals = rivalStep(a);
  openJob(path.join(a.out, 'jobs'));
  const b = await launch();
  const log = [];
  const ig = await collectInstagram(b, a.ig, a.out);
  const fb = a.fb ? await collectFacebook(b, a.fb, a.out) : null;
  await b.close();
  const stills = ['grid.png', ...ig.posts.map((_, i) => `post${i}.png`)]
    .map((f) => path.join(a.out, f)).filter(fs.existsSync);
  const parts = ig.posts.map((p, i) => ({ title: `Post ${i + 1} facts`,
    text: factsOf(p, i) }));
  parts.push({ title: 'Rivals of the order', text: JSON.stringify(rivals) });
  parts.push(...await reels(a.out, ig.posts, ask, log));
  if (fb) parts.push({ title: 'Facebook page plugin', text: fb.text });
  const r = await askClaude({ task: reportTask(parts), stills });
  log.push({ step: 'report', model: r.model, costUsd: r.costUsd },
    { step: 'gemini passes', costUsd: FAL_COSTS });
  fs.writeFileSync(path.join(a.out, 'study-report.md'), r.text);
  fs.writeFileSync(path.join(a.out, 'run-log.json'), JSON.stringify(
    { followers: ig.followers, posts: ig.posts.length, log }, null, 1));
  console.log(`study written to ${a.out}/study-report.md`);
  return 0;
}

if (process.argv[1] && import.meta.url.endsWith(
  path.basename(process.argv[1]))) {
  // a session with no Google key reaches Gemini Flash through fal
  const seam = process.env.STUDY_GEMINI === 'fal' ? falAsk : undefined;
  process.exitCode = await main(process.argv.slice(2), seam);
}
