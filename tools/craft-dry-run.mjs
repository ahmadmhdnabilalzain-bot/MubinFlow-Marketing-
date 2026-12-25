// Dry run of the film plan through the coded flow's free part
// (refusals, plan of shots, price check, prompts) on two UAE briefs.
// No model call, no spend: nothing here imports a door. Prints what a
// plan names: the shots, and the craft lines (CAM ids) it used with
// each line's rule. Usage: node tools/craft-dry-run.mjs [--out file]
import 'tsx';
import fs from 'node:fs';
import { filmRefusal, planShots, shotPrompt }
  from './lib/social-genfilm-plan.mjs';
import { estimate } from './lib/social-genfilm-long.mjs';
import { knownLines } from './lib/craft-lines.mjs';
import { pathToFileURL } from 'node:url';

const L = 'Vertical 9:16.';
export const BRIEFS = [{
  title: 'Brief A: Rimal Roastery, 15 s reel, the first cup of the day',
  film: { shots: [
    { scene: 'Extreme close-up, roasted beans pouring into a steel '
      + 'scoop, soft window light from the left, natural colour, '
      + 'locked frame. ' + L, seconds: 3 },
    { scene: 'Medium shot, a barista in a dark apron and grey cap '
      + 'tamps the coffee, short telephoto look, soft window light, '
      + 'slow push-in, hold. ' + L, seconds: 3 },
    { scene: 'Close-up, espresso pours into a white cup, warm rim '
      + 'of light on the edge, locked frame. ' + L, seconds: 3 },
    { scene: 'Wide, the roastery floor in the morning, deep focus, '
      + 'slow track left, natural colour. ' + L, seconds: 3 },
    { scene: 'Medium close-up, the barista lifts the cup and smiles, '
      + 'natural skin tone, soft daylight, hold. ' + L, seconds: 3 },
  ] } }, {
  title: 'Brief B: Sahaab Skin Clinic, 12 s reel, a calm first visit',
  film: { shots: [
    { scene: 'Wide, a bright clinic reception in Jumeirah, normal '
      + 'lens look, soft daylight, slow pull-out, natural colour. '
      + L, seconds: 4 },
    { scene: 'Medium close-up, a receptionist in a neat navy '
      + 'tunic greets a woman, short telephoto look, soft light from the '
      + 'front-left, gentle fill, natural skin tone, locked frame. '
      + L, seconds: 4 },
    { scene: 'Extreme close-up, a hand rests on a skincare jar on a '
      + 'white shelf, soft box light, natural colour, locked '
      + 'frame, hold. ' + L, seconds: 4 },
  ] } }];

export function report() {
  const known = knownLines(), out = [];
  for (const b of BRIEFS) {
    const bad = filmRefusal(b.film);
    out.push(`== ${b.title}`, `refused: ${bad.length ? bad.join('; ')
      : 'no'}`);
    const plan = planShots(b.film);
    out.push(`shots: ${plan.shots.length}, ${plan.total} s, price check `
      + `${estimate(b.film).micros} USD millionths, the whole film `
      + '(never charged by a dry run)');
    for (const s of plan.shots) {
      out.push(`  ${s.id} [${s.seconds} s, ${s.start}] `
        + shotPrompt(s, '').slice(0, 76));
    }
    out.push('craft lines used:');
    for (const id of plan.craft.lines) {
      out.push(`  ${id}: ${known.get(id) ?? 'UNKNOWN'}`);
    }
    out.push(`notes: ${plan.craft.notes.join('; ') || 'none'}`, '');
  }
  out.push('no model was called; no money was spent.');
  return out.join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const text = report();
  const i = process.argv.indexOf('--out');
  if (i > 0) fs.writeFileSync(process.argv[i + 1], text + '\n');
  else console.log(text);
}
