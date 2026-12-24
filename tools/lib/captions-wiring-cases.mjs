// Cases for the captions option of a reel's motion (run under tsx by
// tools/captions-wiring.test.mjs): what the writer is told, what the
// seam refuses in words, and one real render of a reel through the
// studio with the captions step on, English and Arabic. The speech
// engine is the saved-answer stand-in (no model is downloaded); the
// caption writer, the loudness passes and the burn are real. Prints
// one JSON line.
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { catalogueSummary, motionRefusal, renderMotion }
  from './social-motion.mjs';
import { standInPng } from './social-pictures.mjs';
import { makeFilm } from './social-film.mjs';
import { makeCaptions } from './captions-run.mjs';

const stub = new URL('../fixtures/captions-python-stub.sh',
  import.meta.url).pathname;
process.env.CAPTIONS_REAL_PYTHON = process.env.CAPTIONS_PYTHON
  || 'python3';
process.env.CAPTIONS_PYTHON = stub;

// a headline stands where the drawn map route did
const geo = { family: 'type-in-motion', component: 'headline', props: {
  text: { text: 'Dubai', lang: 'en' }, size: 96, y: 0.4 } };
const en = { lang: 'en', audio: 'voice.wav', model: 'small' };
const out = {};
const cat = await catalogueSummary();
out.catalogue = /- captions: \{ lang, audio/.test(cat);
out.refusals = {
  ok: await motionRefusal({ ...geo, captions: en }),
  lang: await motionRefusal({ ...geo, captions: { ...en, lang: 'fr' } }),
  audio: await motionRefusal({ ...geo, captions: { ...en,
    audio: '/etc/passwd' } }),
  ratio: await motionRefusal({ ...geo, captions: { ...en,
    ratio: '4:5' } }),
  ratioNoBurn: await motionRefusal({ ...geo, captions: { ...en,
    ratio: '4:5', burn: false } }),
  key: await motionRefusal({ ...geo, captions: { ...en, font: 'x' } }),
  shape: await motionRefusal({ ...geo, captions: true }),
};

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'captions-wire-'));
const voice = (f) => spawnSync('ffmpeg', ['-y', '-v', 'error', '-f',
  'lavfi', '-i', "aevalsrc='sin(2*PI*220*t)*0.03*(0.6+0.4*sin(2*PI*"
  + "0.2*t))+0.8*lt(mod(t,1),0.002)*sin(2*PI*1000*t)':s=48000:d=12",
path.join(dir, f)]);
voice('voice.wav'); voice('voice-ar.wav');
const run = (id, captions) => renderMotion({ motion: { ...geo,
  captions }, plate: standInPng(72), id, dir });
// the English reel goes through the film record the order keeps
const film = await makeFilm({ w: { kind: 'reel', motion: { ...geo,
  captions: en } }, plate: standInPng(72), id: 'en', dir });
const c = film.steps?.captions;
out.en = { err: film.error ?? c?.error, uses: film.uses,
  more: film.more, steps: Object.keys(film.steps ?? {}), lang: c?.lang,
  ratio: c?.ratio, engine: c?.engine, writer: c?.subtitleWriter,
  captions: c?.captions, within: c?.loudness?.withinTarget,
  lufs: c?.loudness?.after.lufs, truePeak: c?.loudness?.after.truePeakDb,
  mp4: fs.existsSync(path.join(dir, 'en-captioned.mp4')),
  frame: fs.existsSync(path.join(dir, 'en-captions-frame.png')) };
const ass = fs.readFileSync(path.join(dir, 'en-captions.ass'), 'utf8');
out.enAss = { inter: /Style: Caption,Inter,/.test(ass),
  bottom: /,2,70,70,677,1\n/.test(ass) };
const b = await run('ar', { lang: 'ar', audio: 'voice-ar.wav' });
const ar = b.more?.record.captions;
const aass = fs.readFileSync(path.join(dir, 'ar-captions.ass'), 'utf8');
out.ar = { ok: b.ok, err: ar?.error, within: ar?.loudness?.withinTarget,
  noto: /Style: Caption,Noto Sans Arabic,/.test(aass),
  enc: /,677,178\n/.test(aass) };
const none = await makeCaptions({ captions: { ...en,
  audio: 'missing.wav' }, dir, id: 'none' });
out.missing = none.error;
fs.rmSync(dir, { recursive: true, force: true });
console.log(JSON.stringify(out));
