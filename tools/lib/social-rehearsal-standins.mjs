// The stand-ins of the social rehearsal, one for each paid port and no
// other: writer, senior seat, picture, studio render, the generated
// film's doors, the film describer and the talk seat. Their words are
// placeholders of the right shape, not copy to publish. Calls are logged.
import { standInBriefSeats } from './social-video-brief-standin.mjs';
import { SEAT_YES } from './seat-yes.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fakePorts } from './genfilm-fakes.mjs';
import { standInPng } from './social-pictures.mjs';
import { REAL } from './social-film.mjs';
import { standInDoc } from './social-layout-standin.mjs';

const copy = (en, ar) => ({ en: { headline: en }, ar: { headline: ar } });
const COVER = copy('One team, every piece', 'فريق واحد لكل قطعة');
const POST = { copy: COVER };
const CAROUSEL = { copy: COVER, slides: [
  copy('You say what you do', 'تقول ماذا تعمل'),
  copy('You see each piece first', 'ترى كل قطعة أولاً'),
  copy('MubinFlow - Insurance Brokers', 'مع MubinFlow - Insurance Brokers')] };
const MOTION = { family: 'type-in-motion', component: 'headline', props: {
  text: { text: 'One team.', lang: 'en' }, size: 150, build: 'word',
  y: 0.4 } };
const FILM = { speaker: { look: 'A woman in her thirties in a plain long '
  + 'blouse at an office desk', voice: { language: 'en' } }, shots: [
  { scene: 'She looks up from her desk in morning light', seconds: 4,
    line: 'One team for all of it.' },
  { scene: 'Her screen shows one calm, finished page', seconds: 3 }] };
const BY_FORM = [[/carousel/, { kind: 'carousel', design: CAROUSEL }],
  [/film/, { kind: 'reel', film: FILM }],
  [/motion/, { kind: 'reel', motion: MOTION }],
  [/./, { kind: 'post', design: POST }]];

const written = (form, day, n) => ({
  ...BY_FORM.find(([re]) => re.test(form))[1], platform: 'instagram', day,
  picture: `A quiet desk in morning light, view ${n}`,
  hashtags: ['#UAE', '#Dubai'],
  caption: { en: `Piece ${`ABCDEFGH`[n - 1] ?? n}: one team, one place.`,
    // a letter, never a figure: nothing on file would hold one
    ar: `القطعة ${'أبجدهوزح'[n - 1] ?? 'ط'}: فريق واحد في مكان واحد.` } });

const voiceOf = (t) => /^Voice: (.*)$/m.exec(t)?.[1];

/** A change the owner asked for: a script edit changes the spoken line,
 * a comment changes the caption. */
function revised(p, request) {
  const line = voiceOf(request);
  if (p.film && line && line !== 'none') {
    return { ...p, film: { ...p.film, shots: p.film.shots.map((s, i) =>
      i === 0 ? { ...s, line } : s) } };
  }
  return { ...p, caption: { en: `${p.caption.en} Warmer light.`,
    ar: `${p.caption.ar} بضوء أدفأ.` } };
}

export function standIns() {
  const log = [];
  let n = 0;
  const agents = { ...standInBriefSeats,
    write: async (brief, days, _p, _c, notes, forms) => {
      log.push({ call: 'write', form: forms?.[0], notes: notes.length,
        goals: brief.goals, forbidden: brief.mustNotSay?.length ?? 0 });
      return days.map((d, i) => written(forms?.[i] ?? '', d, ++n));
    },
    seat: async () => { log.push({ call: 'seat' }); return SEAT_YES; },
    repair: async (_b, p, why) => { log.push({ call: 'repair', why });
      return p; },
    revise: async (_b, p, request) => { log.push({ call: 'revise' });
      return revised(p, request); } };
  const render = async ({ id, dir }) => {
    log.push({ call: 'motion-render' });
    fs.mkdirSync(dir, { recursive: true });
    const film = path.join(dir, `${id}.mp4`);
    const sheet = path.join(dir, `${id}-sheet.png`);
    fs.writeFileSync(film, 'stand-in film');
    fs.writeFileSync(sheet, standInPng());
    return { ok: true, film, sheet, frames: [0, 1000],
      measures: { lengthMs: 2000, framesWritten: 30 } };
  };
  const gen = fakePorts([]);
  gen.join = async (_files, out) => fs.writeFileSync(out, 'stand-in film');
  // the design agent: a sound stand-in document for the frames asked
  const designer = async ({ task }) => {
    log.push({ call: 'design' });
    const frames = Number(/of (\d+) frame/.exec(task)?.[1] ?? 1);
    return JSON.stringify(standInDoc(frames));
  };
  // a stand-in's line in an approval talk, marked as one
  const talkAsk = async (i) => { log.push({ call: 'talk' });
    const words = `stand-in ${i.seat}: ${i.kind} on ${i.artifact}`;
    return { settled: true, words }; };
  return { log, agents, film: gen, designer, talkAsk,
    motion: { refusal: REAL.refusal, render },
    // these play the made work: a piece marked a stand-in is never shown
    pictures: async () => { log.push({ call: 'picture' });
      return { bytes: standInPng(1080), standIn: false }; },
    describe: async () => ({ text: 'A stand-in description.' }) };
}
