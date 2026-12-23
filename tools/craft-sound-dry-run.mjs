#!/usr/bin/env node
// A dry run of the generated film's coded flow on two UAE briefs (W-CRAFT
// sfx-music): the ask is checked, the film is "made" through fake doors
// (no model call, no spend), and the sound plan the flow records is
// printed with the craft lines it used. Run:
//   node tools/craft-sound-dry-run.mjs > docs/verification/craft-sfx-music.txt
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { filmRefusal, planShots } from './lib/social-genfilm-plan.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { fakePorts } from './lib/genfilm-fakes.mjs';
import { CRAFT_FILES, REVIEW_BAR, craftLines, soundText, unknownCites }
  from './lib/social-genfilm-sound.mjs';
import { retrieve } from './lib/pool-retrieve.mjs';
import { QUESTIONS } from './lib/sound-craft-questions.mjs';
import { pathToFileURL } from 'node:url';

export const BRIEFS = [
  { name: 'Cafe in Jumeirah, Dubai: cardamom latte reel, 15 s, no voice',
    film: { sector: 'cafe', shots: [
      { scene: 'Slow push-in on a cardamom latte on a marble counter',
        seconds: 4 },
      { scene: 'Whip pan to a tray of warm pastries by the window',
        seconds: 3 },
      { scene: 'The barista slides the cup across the counter to a guest',
        seconds: 4 },
      { scene: 'Reveal of the menu board with the launch price',
        seconds: 4 }],
    score: { prompt: 'Soft lo-fi, warm keys and light brushes, 100 BPM, '
      + 'instrumental only' } } },
  { name: 'Apartment tour in Dubai Marina: one Arabic line, voice-led',
    film: { sector: 'property', speaker: { look: 'A man in his forties in '
      + 'a plain white kandura at a marina window', voice: { id: 'v-ar-1',
      language: 'ar' } }, shots: [
      { scene: 'The agent stands at the window of a marina apartment',
        seconds: 4, line: 'مرحبا بكم في شقتكم الجديدة في مارينا' },
      { scene: 'Slow pan across a sunlit living room with a marble floor',
        seconds: 4 },
      { scene: 'Final shot: the balcony door opens to the marina and the '
        + 'offer is revealed', seconds: 4 }],
    score: { prompt: 'Warm acoustic guitar, soft piano and a light pad, '
      + '90 BPM' } } },
];

async function run() {
  const known = craftLines().size;
  console.log(`Craft lines in the sound craft files: ${known}`);
  for (const b of BRIEFS) {
    console.log(`\n== ${b.name}`);
    const why = filmRefusal(b.film);
    console.log(`ask refused: ${why.length ? why.join(' | ') : 'no'}`);
    const plan = planShots(b.film);
    console.log(`shots: ${plan.shots.length}, ${plan.total} s`);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'craft-'));
    const log = [];
    const r = await makeGenFilm({ w: { film: b.film }, plate: Buffer.from(
      'plate'), id: 'dry', dir, d: fakePorts(log) });
    console.log(`doors called (fake, no spend): ${log.length}`);
    console.log(`error: ${r.error ?? 'none'}`);
    const sp = r.soundPlan;
    console.log(soundText(sp));
    console.log(`cited ids not in the files: ${unknownCites(sp).join(
      ', ') || 'none'}`);
    console.log(`bed prompt the plan suggests: ${sp.bed.prompt}`);
  }
}
function retrieval() {
  const mine = new Set([...CRAFT_FILES, REVIEW_BAR]);
  console.log('\n== Retrieval: ten paraphrased questions, top 3 passages');
  for (const [kind, service, query] of QUESTIONS) {
    const got = retrieve({ services: [service], role: 'sound-designer',
      kind, query, limit: 3 });
    const top = [...new Set(got.map((p) => p.path))].slice(0, 3);
    const hit = top.findIndex((p) => mine.has(p)) + 1;
    console.log(`${hit ? `hit at ${hit}` : 'MISS'} | ${kind}/${service} `
      + `| ${query}\n    ${top.map((p) => path.basename(p)).join(' ; ')}`);
  }
}

const main = import.meta.url === pathToFileURL(process.argv[1] ?? '').href;
if (main) {
  await run();
  retrieval();
}
