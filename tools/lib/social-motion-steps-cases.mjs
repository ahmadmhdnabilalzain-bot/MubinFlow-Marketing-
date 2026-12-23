// Cases for the order steps of a reel's motion (run under tsx by
// tools/social-motion-steps.test.mjs): what the writer is told, what
// the seam refuses in words, what it builds, and one real render of
// the geo route (label ground), a write-on in Arabic and the alpha,
// loop and dialogue steps. Prints one JSON line.
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { buildComposition, catalogueSummary, motionRefusal,
  renderMotion } from './social-motion.mjs';
import { prepareMotion } from './social-motion-steps.mjs';
import { batchRefusal, dialogueOf } from './social-motion-after.mjs';
import { standInPng } from './social-pictures.mjs';

// `geo` is the plate motion these cases run; a headline stands where the
// drawn map route did
const geo = { family: 'type-in-motion', component: 'headline', props: {
  text: { text: 'Dubai to Abu Dhabi', lang: 'en' }, y: 0.4 } };
const route = geo.props;
const word = (text, lang) => ({ family: 'write-on', component: 'write-on',
  props: { text: { text, lang }, y: 0.45 } });
const out = {};
const cat = await catalogueSummary();
out.catalogue = { steps: cat.includes('### Steps of a motion'),
  needsOutline: /write-on:[^\n]*Needs: [^.]*outline/.test(cat),
  seamNote: cat.includes('The seam shapes the outline') };
out.refusals = {
  writeOnText: await motionRefusal(word('Dubai', 'en')),
  finishBad: await motionRefusal({ ...geo, finish: { kind: 'sepia' } }),
  finishOk: await motionRefusal({ ...geo, finish: { kind: 'halftone',
    props: { strength: 0.5 } } }),
  thenBad: await motionRefusal({ ...geo, then: { ...geo,
    join: { kind: 'wobble' } } }),
  lottieBad: await motionRefusal({ ...geo, lottie: { make: 'film' } }),
  riveBad: await motionRefusal({ ...geo, rive: { file: 'nope' } }),
  keyBad: await motionRefusal({ ...geo, sparkle: true }),
  alphaBad: await motionRefusal({ ...geo, alpha: 'yes' }),
  batchNoHole: await motionRefusal({ ...geo, batch: { rows: [{ id: 'a' }] } }),
  dialogueBad: await motionRefusal({ ...geo, dialogue: { line: 3 } }),
};
out.batch = { none: batchRefusal({ rows: [] }, route).length,
  six: batchRefusal({ rows: [1, 2, 3, 4, 5, 6] }, route).length,
  ok: batchRefusal({ rows: [{ id: 'a', n: 'x' }] },
    { text: '{{n}}' }).length };
const en = await prepareMotion(word('Dubai', 'en'));
const ar = await prepareMotion(word('دبي', 'ar'));
out.outline = { en: [typeof en.props.outline, en.props.outlineWidth > 0,
  en.props.outlineAscent > 0], ar: [typeof ar.props.outline,
  ar.props.outlineWidth > 0, ar.props.outlineAscent > 0],
  differ: en.props.outline !== ar.props.outline,
  other: (await prepareMotion(geo)) === geo };
const ov = [{ source: { id: 'rive', kind: 'sequence', path: 'x/%05d.png',
  fps: 30, alpha: true }, place: { x: 0.5, y: 0.4, width: 0.5 } }];
const c = buildComposition({ ...geo, finish: { kind: 'dither' },
  then: { ...geo,
    join: { kind: 'ripple', frames: 20 } } }, 'p.png', 150, undefined, ov);
out.comp = { finish: c.finish?.[0].kind, join: c.joins?.[0].kind,
  at: c.joins?.[0].at, clips: c.tracks[1].clips.map((k) => k.id),
  sources: c.sources.map((s) => s.id) };
const plain = buildComposition(geo, 'p.png');
out.plain = { finish: plain.finish, joins: plain.joins,
  clips: plain.tracks[1].clips.length };
out.dialogue = await dialogueOf({ dialogue: { line:
  'These dates have been in my family for generations.' } });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'steps-'));
const run = async (id, m) => renderMotion({ motion: m, plate:
  standInPng(64), id, dir });
const g = await run('g', { ...geo, alpha: true, loop: true });
out.geo = { ok: g.ok, message: g.message, files: g.more?.files,
  alpha: g.more?.record.alpha?.kind, loop: g.more?.record.loop?.seam,
  mp4: fs.existsSync(path.join(dir, 'g.mp4')),
  webm: fs.existsSync(path.join(dir, 'g-alpha.webm')) };
const w = await run('w', word('دبي', 'ar'));
out.writeOnAr = { ok: w.ok, message: w.message };
console.log(JSON.stringify(out));
