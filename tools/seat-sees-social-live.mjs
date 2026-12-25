#!/usr/bin/env node
// fix-seat-sees live proof, social seat on its own (LEDGER 4kg, 4us):
// the creative director's seat (runner, Sonnet on the session, no API
// key) judges one post whose plate is the code's labelled stand-in, with
// the picture attached. The seat's reasons are filed beside the usage
// line that shows the call carried images.
//   node --import tsx tools/seat-sees-social-live.mjs [out-dir]
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { sdkSession, doorSession, runnerSocialAgents } from
  '../packages/runner/src/index.ts';
import { standInPng } from './lib/social-pictures.mjs';
import { asImages, filmFacts, socialLook } from './lib/seat-eyes.mjs';
import { describeFilm, MOTION_ROLE, MOTION_USE } from './lib/motion-gemini.mjs';
import { measureVideo } from './lib/motion-measure.mjs';
import { withUsage } from './lib/usage.mjs';

const repo = path.resolve(import.meta.dirname, '..');
const out = path.resolve(process.argv[2]
  ?? `${repo}/lab/reach/fix-seat-sees/seat`);
fs.mkdirSync(out, { recursive: true });
process.env.MF_JOBS_ROOT = path.join(out, 'jobs');
const brief = { business: 'Dune Bakery', sector: 'bakery, Al Quoz, '
  + 'Dubai', goals: 'more weekday morning walk-ins', tone: 'warm, local' };
const post = { kind: 'post', platform: 'instagram', day: '2026-12-23',
  picture: 'Fresh loaves on a wooden counter in morning light, Al Quoz '
    + 'bakery', caption: { en: 'Bread out of the oven by 7 am, Monday to '
    + 'Friday, in Al Quoz.', ar: 'خبز طازج من الفرن منذ السابعة صباحاً، '
    + 'من الاثنين إلى الجمعة، في القوز.' } };
const plate = path.join(out, 'p1.png');
fs.writeFileSync(plate, standInPng(64));
const model = 'claude-sonnet-5-6';
const agents = runnerSocialAgents({ root: repo, model,
  session: doorSession(sdkSession(), { model, estimateUsd: 0.12 }),
  limits: { maxTurns: 12, maxSeconds: 300, maxCostMicros: 600_000 } });
const pics = asImages(socialLook({ picture: plate, dir: out }));
const r = await withUsage({ job: 'INT-seat-sees', step: 'social-seat',
  role: 'creative-director', service: 'social-content',
  root: process.env.MF_JOBS_ROOT }, () => agents.seat(brief, post,
  'creative-director', undefined, pics));
// a reel: judged from its Gemini description and measured figures,
// never frames (fix-seat-film). SEAT_FILM is a real studio reel; with no
// Gemini key the description cannot be made and the run stops here.
const file = process.env.SEAT_FILM;
let reel;
if (file) {
  const { text } = await describeFilm(file, { usage: { job: 'INT-seat-film',
    step: 'social-describe', role: MOTION_ROLE, use: MOTION_USE,
      service: 'social-content',
    root: process.env.MF_JOBS_ROOT }, root: out });
  const m = measureVideo(file);
  const facts = filmFacts({ file, lengthMs: m.durationS * 1000,
    width: m.width, height: m.height, frames: m.frames }, text);
  const rp = asImages(socialLook({ picture: plate }));
  const rpost = { ...post, kind: 'reel', motion: { family: 'type-in-motion',
    component: 'headline', props: { text: { text: 'Bread by 7 am',
      lang: 'en' } } } };
  reel = { pictures: rp.map((p) => path.basename(p.path)), description:
    `${file}.description.txt`, answer: await withUsage({ job:
    'INT-seat-sees', step: 'social-seat', role: 'creative-director',
  service: 'social-content', root: process.env.MF_JOBS_ROOT }, () =>
    agents.seat(brief, rpost, 'creative-director', facts, rp)) };
}
fs.writeFileSync(path.join(out, 'answer.json'), JSON.stringify({
  pictures: pics.map((p) => path.basename(p.path)), answer: r, reel },
  null, 1));
console.log(JSON.stringify({ pictures: pics.length, answer: r, reel },
  null, 1));
