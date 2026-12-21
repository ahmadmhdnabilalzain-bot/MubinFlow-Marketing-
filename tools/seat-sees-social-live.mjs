#!/usr/bin/env node
// fix-seat-sees live proof, social seat on its own (LEDGER 4kg, 4us):
// the creative director's seat (runner, Sonnet on the session, no API
// key) judges one post whose plate is the code's labelled stand-in, with
// the picture attached. The seat's reasons are filed beside the usage
// line that shows the call carried images.
//   node --import tsx tools/seat-sees-social-live.mjs [out-dir]
import fs from 'node:fs';
import path from 'node:path';
import { sdkSession, doorSession, runnerSocialAgents } from
  '../packages/runner/src/index.ts';
import { standInPng } from './lib/social-pictures.mjs';
import { asImages, socialLook } from './lib/seat-eyes.mjs';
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
const model = 'sonnet';
const agents = runnerSocialAgents({ root: repo, model,
  session: doorSession(sdkSession(), { model, estimateUsd: 0.12 }),
  limits: { maxTurns: 12, maxSeconds: 300, maxCostMicros: 600_000 } });
const pics = asImages(socialLook({ picture: plate, dir: out }));
const r = await withUsage({ job: 'INT-seat-sees', step: 'social-seat',
  role: 'creative-director', service: 'social-content',
  root: process.env.MF_JOBS_ROOT }, () => agents.seat(brief, post,
  'creative-director', undefined, pics));
// a reel: its plate, its contact sheet and three frames, from a film made
// for the lab by ffmpeg (a test pattern: the seat should say so)
const film = process.env.SEAT_FILM_DIR;
let reel;
if (film) {
  const facts = { file: path.join(film, 'p1.mp4'), contactSheet:
    path.join(film, 'p1-sheet.png'), lengthMs: 3000, width: 270,
  height: 480, frames: 30, frameTimesMs: [0, 100] };
  const rp = asImages(socialLook({ picture: plate, film: {}, facts,
    dir: out }));
  const rpost = { ...post, kind: 'reel', motion: { family: 'type-in-motion',
    component: 'headline', props: { text: { text: 'Bread by 7 am',
      lang: 'en' } } } };
  reel = { pictures: rp.map((p) => path.basename(p.path)),
    answer: await withUsage({ job: 'INT-seat-sees', step: 'social-seat',
      role: 'creative-director', service: 'social-content',
      root: process.env.MF_JOBS_ROOT }, () => agents.seat(brief, rpost,
      'creative-director', facts, rp)) };
}
fs.writeFileSync(path.join(out, 'answer.json'), JSON.stringify({
  pictures: pics.map((p) => path.basename(p.path)), answer: r, reel },
  null, 1));
console.log(JSON.stringify({ pictures: pics.length, answer: r, reel },
  null, 1));
