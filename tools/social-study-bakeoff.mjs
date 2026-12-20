#!/usr/bin/env node
// The measured model comparison of LEDGER 4um: the same material and
// the same task go to Claude Sonnet and to Gemini Flash; every answer,
// time and cost is filed. Material comes from social-study-collect.
//   node tools/social-study-bakeoff.mjs <collected-dir> <out-dir>
import fs from 'node:fs';
import path from 'node:path';
import { claudeRead, geminiImages, geminiVideo, sampleFrames }
  from './social-study-read.mjs';

export const STUDY = 'You are the study analyst of a UAE social media '
  + 'agency. The material is the public face of one business profile, '
  + 'seen as a person browsing it would see it. Write a study report '
  + 'with these headings: Facts (followers, post count, and per piece: '
  + 'format, hook, on-screen text quoted exactly, language, likes); '
  + 'Hooks; Visual quality; Cadence and formats; What performs; '
  + 'Weaknesses; The bar we must beat. Never invent: say what you '
  + 'cannot see.';

export const REEL = 'You are the study analyst of a UAE social media '
  + 'agency. Study this one reel from a public business profile. '
  + 'Report: the length; the hook in the first three seconds; every '
  + 'piece of on-screen text, quoted exactly, with the second it '
  + 'appears; the language of any speech or song and whether there is '
  + 'music, voice or neither; whether captions are burned in; the '
  + 'pacing (number of cuts); what the film shows, in order; weaknesses; '
  + 'the bar we must beat. Never invent: say what you cannot hear or see.';

const FRAMES = ' The film is given as still frames, one every two '
  + 'seconds, in order; you cannot hear it, so say so for sound.';

/** Figures of the public price lists, used only where a service does
 * not report its own cost (fal returns none): dollars per million
 * tokens for Gemini 2.5 Flash. Marked "estimated" wherever shown. */
export const GEMINI_RATE = { inUsd: 0.3, outUsd: 2.5 };
export const tokens = (text) => Math.ceil(text.length / 3.5);

export function estimateGemini(inputTokens, text) {
  return (inputTokens * GEMINI_RATE.inUsd + tokens(text)
    * GEMINI_RATE.outUsd) / 1e6;
}

function file(out, name, r) {
  fs.writeFileSync(path.join(out, `${name}.md`), r.text ?? '');
  return { name, seconds: r.seconds, costUsd: r.costUsd ?? null,
    error: r.error ?? null, chars: (r.text ?? '').length };
}

export async function main(argv) {
  const [dir, out] = argv;
  if (!out) return 2;
  fs.mkdirSync(out, { recursive: true });
  const rows = [];
  const grid = [path.join(dir, 'grid.png'), ...[0, 1, 2, 3, 4, 5]
    .map((i) => path.join(dir, `post${i}.png`))].filter(fs.existsSync);
  const c = claudeRead({ task: STUDY, images: grid });
  rows.push({ ...file(out, 'grid-sonnet', c),
    input: `${grid.length} pictures` });
  const g = await geminiImages({ task: STUDY, images: grid });
  rows.push({ ...file(out, 'grid-gemini', g), input: `${grid.length} pictures`,
    estUsd: estimateGemini(258 * grid.length + 150, g.text ?? '') });
  for (const n of [0, 3]) {
    const film = path.join(dir, `reel${n}.mp4`);
    if (!fs.existsSync(film)) continue;
    const frames = sampleFrames(film, path.join(out, `frames${n}`));
    const cr = claudeRead({ task: REEL + FRAMES, images: frames });
    rows.push({ ...file(out, `reel${n}-sonnet`, cr),
      input: `${frames.length} frames` });
    const gr = await geminiVideo({ task: REEL, film });
    rows.push({ ...file(out, `reel${n}-gemini`, gr), input: 'native film',
      estUsd: estimateGemini(300 * 27, gr.text ?? '') });
  }
  fs.writeFileSync(path.join(out, 'runs.json'), JSON.stringify(rows, null, 1));
  for (const r of rows) console.log(JSON.stringify(r));
  return 0;
}

if (process.argv[1] && import.meta.url.endsWith(
  path.basename(process.argv[1]))) {
  process.exitCode = await main(process.argv.slice(2));
}
