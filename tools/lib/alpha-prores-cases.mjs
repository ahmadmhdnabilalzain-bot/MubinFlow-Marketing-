// Cases for tools/alpha-prores.test.mjs (run under tsx): what the
// alpha step accepts, what the writer is told, and a real render of
// the motion alone as a ProRes 4444 MOV and as a WebM. Prints one JSON
// line. No model call and no spend.
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { catalogueSummary, motionRefusal, renderMotion }
  from './social-motion.mjs';
import { standInPng } from './social-pictures.mjs';

// a headline stands where the drawn map route did
const geo = { family: 'type-in-motion', component: 'headline', props: {
  text: { text: 'Dubai', lang: 'en' }, size: 96, y: 0.4 } };
const out = {};
const cat = await catalogueSummary();
out.told = cat.includes('"prores"');
const why = async (alpha) => (await motionRefusal({ ...geo, alpha }))[0];
out.refusals = { yes: await why(true), prores: await why('prores'),
  bad: await why('mov'), proto: await why('constructor'),
  off: await why(false) };

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alpha-'));
const probe = (f) => {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=codec_name,pix_fmt,width,height,nb_frames',
    '-of', 'json', f], { encoding: 'utf8' });
  return JSON.parse(r.stdout).streams[0];
};
const run = async (id, alpha) => {
  const r = await renderMotion({ motion: { ...geo, alpha }, plate:
    standInPng(64), id, dir });
  const rec = r.more?.record.alpha;
  const file = rec?.file && path.join(dir, rec.file);
  return { ok: r.ok, message: r.message, files: r.more?.files, kind:
    rec?.kind, error: rec?.error, stream: file && probe(file) };
};
out.prores = await run('p', 'prores');
out.webm = await run('w', true);
console.log(JSON.stringify(out));
