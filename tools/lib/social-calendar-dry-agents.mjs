// The fakes of the dry run of the social month (tools/
// social-calendar-dry-run.mjs): a scripted writer, a seat that passes
// every post, and a picture maker that draws a gradient with ffmpeg
// (no paid call). Counts how many pictures were being made at once.
import { standInBriefSeats }
  from './social-video-brief-standin.mjs';
import { SEAT_YES } from './seat-yes.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { SPOKEN } from './genfilm-fakes.mjs';

const run = promisify(execFile);
const EN = ['Sourdough, out of the oven early.',
  'Butter croissants, fresh every morning.',
  'Warm bread and coffee on the corner.',
  'Date cookies the way home bakes them.',
  'Friday breakfast for the whole table.',
  'Our dough rests a full night.',
  'Hot zaatar manakish, ready at noon.',
  'A family cake, baked to order.'];
const AR = ['خبز العجين المخمّر، يخرج من الفرن في السابعة صباحاً.',
  'كرواسون الزبدة، طازج كل صباح.',
  'قهوة وخبز دافئ في زاوية الحيّ.',
  'كعك التمر كما يخبزه البيت.',
  'فطور الجمعة لكل أفراد العائلة.',
  'عجينتنا تستريح ليلة كاملة.',
  'مناقيش زعتر ساخنة، جاهزة عند الظهر.',
  'كعكة العائلة، تُخبز حسب الطلب.'];
const WHERE = ['instagram', 'facebook', 'tiktok', 'instagram', 'linkedin'];
const TAGS = [['#KestrelBakery', '#DubaiBakery', '#UAEbakery'],
  ['#KestrelBakery', '#sourdough', '#Dubai'],
  ['#bakery', '#UAE', '#KestrelBakery']];
const MOTION = { family: 'type-in-motion', component: 'headline', props: {
  text: { text: 'Bread by noon.', lang: 'en' }, size: 150,
  build: 'word', y: 0.4 } };
const head = (en, ar) => ({ en: { headline: en }, ar: { headline: ar } });
/** What makes a carousel one: its cover words and its frames. */
export const CAROUSEL = { copy: head('From our oven', 'من فرننا'),
  slides: [head('Mixed the night before', 'يُعجن ليلاً'),
    head('Baked by morning', 'يُخبز صباحاً')] };
const HUES = [['#c8553d', '#f28f3b'], ['#2d5d7b', '#88c0d0'],
  ['#4f7942', '#c5d86d'], ['#7b3f61', '#e0a899'],
  ['#3d405b', '#81b29a'], ['#8d6e3f', '#f2cc8f']];

/** The writer, seat and picture maker, and a log of what they did. */
export function dryAgents() {
  const log = { calls: [], max: 0, pictures: 0, refused: [] };
  let inflight = 0;
  const kind = (form) => /carousel/.test(form) ? 'carousel'
    : /film/.test(form) ? 'reel-film' : /motion/.test(form) ? 'reel-motion'
      : 'post';
  const write = async (_b, days, _platform, _cat, _win, forms = []) =>
    days.map((day, i) => {
      const k = kind(forms[i] ?? '');
      const platform = k.startsWith('reel') && WHERE[i % 5] === 'linkedin'
        ? 'instagram' : WHERE[i % 5];
      const tags = i === 4 ? ['#followforfollow', '#bakery'] : TAGS[i % 3];
      return { kind: k.startsWith('reel') ? 'reel' : k, platform, day,
        picture: `Bread scene ${i + 1}, loaves on marble in morning light`,
        caption: { en: EN[i % 8], ar: AR[i % 8] },
        hashtags: platform === 'linkedin' ? tags.slice(0, 3) : tags,
        ...(k === 'carousel' ? { design: CAROUSEL } : {}),
        ...(k === 'reel-motion' ? { motion: MOTION } : {}),
        ...(k === 'reel-film' ? { film: SPOKEN } : {}) };
    });
  const repair = async (_b, p, reasons) => {
    const bad = reasons.filter((r) => r.startsWith('hashtags:'));
    if (bad.length) {
      log.refused.push(bad);
      return { ...p, hashtags: ['#KestrelBakery', '#bakery', '#UAE'] };
    }
    return p;
  };
  const picture = async ({ ratio, dir, prompt }) => {
    inflight++; log.max = Math.max(log.max, inflight); log.pictures++;
    try {
      const n = Number(/\d+/.exec(prompt)?.[0] ?? 0);
      const [a, b] = HUES[n % HUES.length];
      const size = ratio === '9:16' ? '540x960' : '720x900';
      const file = path.join(dir, `dry-${n}-${process.pid}.png`);
      fs.mkdirSync(dir, { recursive: true });
      await run('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
        `gradients=s=${size}:c0=${a}:c1=${b}:seed=${n}:n=2:d=1`,
        '-frames:v', '1', file]);
      const bytes = fs.readFileSync(file);
      fs.unlinkSync(file);
      await new Promise((r) => setTimeout(r, 40));
      return { bytes, standIn: true };
    } finally { inflight--; }
  };
  const agents = { ...standInBriefSeats, write, repair,
    revise: async (_b, p) => p,
    seat: async () => SEAT_YES };
  return { agents, log, picture };
}
