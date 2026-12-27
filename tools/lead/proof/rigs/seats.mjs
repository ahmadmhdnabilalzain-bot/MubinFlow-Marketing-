// Stand-in answers of the model seats: no model is called. Copied into
// tools/lib of a throwaway tree by the run scripts.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withFixed } from './gen-loop-testkit.mjs';
import { standInReading } from './prompt-write.mjs';
import { wholeList } from './genfilm-prepared-kit.mjs';

const yes = (words, more = {}) => JSON.stringify({ ...more, words });
const MAKERS = ['happy_wan', 'muse_image_2', 'nano_banana_3'];

function shotList() {
  const kit = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-'));
  const list = wholeList(kit);
  list.shotList = list.shotList.map((x) => ({ ...x,
    side: 'the counter side', end: 'the hand rests',
    direction: 'left to right', eyeline: 'to the counter',
    model: 'happy_wan' }));
  return JSON.stringify(list);
}
let list;

function followed(t) {
  const all = MAKERS.map((maker) => {
    try {
      return JSON.parse(standInReading({ draft: '', maker }).text)
        .followed ?? [];
    } catch { return []; }
  });
  return all.find((l) => l.length && l.every((x) => t.includes(x)))
    ?? all[2];
}

function adjusted(t) {
  const [, draft = '', said = '[]'] = new RegExp('--- draft ---\\n'
    + '([\\s\\S]*?)\\n\\n--- adjustments ---\\n(\\[[\\s\\S]*?\\}\\])')
    .exec(t) ?? [];
  let a = [];
  try { a = JSON.parse(said); } catch { /* none */ }
  const more = a.map((x) => /lacks the words "([\s\S]*)"$/
    .exec(x.what ?? '')?.[1] ?? '').join(' ');
  return JSON.stringify({ words: 'Applied.',
    outcomes: a.map((_, index) => ({ index, status: 'applied',
      reason: '' })),
    text: `${draft} ${more}`.replace(/  +/g, ' ')
      .replace(/ ([,.;])/g, '$1').trim() });
}

function reviewed(t) {
  const checked = [...t.matchAll(/^## segment (\S+)$/gm)]
    .map((x) => ({ segment: x[1], reason: 'read' }));
  return yes('The work holds as it stands.', { settled: true,
    confirmed: true, adjustments: [], checked, followed: followed(t) });
}

/** The answer to a talk's own questions, or null. */
function talk(t, state) {
  if (globalThis.zzTalk
    && /--- draft ---|--- the ruling ---|did not agree/.test(t)) {
    const k = globalThis.zzTalk;
    globalThis.zzTalk = '';
    if (k === 'confirm') return yes('I accept it.', { settled: true });
    if (k === 'rule') return yes('It stands.', { stands: true });
    return yes('I have the ruling.', { confirmed: true });
  }
  if (/Confirm or not\.|answered, not confirmed|\{"settled":true\|false/
    .test(t)) return yes('I accept it.', { settled: true });
  if (/Say whether you have this ruling/.test(t)) {
    return yes('I have it.', { confirmed: true });
  }
  const tail = t.slice(-1500);
  if (/"confirmed"/.test(tail) && !/"youngest"/.test(t.slice(-400))) {
    return yes('I accept it.', { confirmed: true, settled: true });
  }
  if (/"stands"/.test(tail)) return yes('It stands.', { stands: true });
  return state ?? null;
}

/** Questions about people and pictures, or null. */
function people(t) {
  if (/Name the MAIN person of/.test(t)) {
    const d = /"dress":"one of ([a-z0-9_-]+)/i.exec(t);
    return yes('A grown baker.', { who: 'the baker', sex: 'woman',
      age: 35, dress: d ? d[1] : 'abaya' });
  }
  if (/Pick the sheet that best serves/.test(t)) {
    return yes('The first serves it.', { pick: 0 });
  }
  if (/"youngest"/.test(t.slice(-600))) {
    return yes('Every person is a grown adult.', { youngest: 40 });
  }
  if (/You looked at a picture and/.test(t.slice(-2500))) {
    return yes('I accept it.', { confirmed: true });
  }
  if (/"boxes"/.test(t.slice(-1500))) {
    return yes('Nothing to crop.', { boxes: [] });
  }
  if (/"believed"/.test(t.slice(-4000))) {
    return yes('The take holds.', { believed: true, youngest: 40,
      tells: [], change: '' });
  }
  return null;
}

function prompt(t) {
  const k = t.lastIndexOf('Answer with the prompt only.');
  if (k < 0) return withFixed(t, 'a loaf on a marble counter');
  const plan = t.slice(k + 28).split('\n--- ')[0].trim();
  const at = plan.indexOf('The prompt holds these words exactly:');
  if (at < 0) return withFixed(t, plan);
  return `${plan.slice(0, at).split('Composition:')[0].trim()}\n`
    + plan.slice(at + 37).trim();
}

/** `message` of one seat call, answered. */
export function answer(message) {
  const t = String(message);
  const sp = t.lastIndexOf('square brackets.\n\n');
  if (/Direct the delivery of this spoken line/.test(t) && sp >= 0
    && !/--- draft ---/.test(t)) {
    return t.slice(sp + 18).split('\n')[0].trim();
  }
  if (/--- adjustments ---/.test(t)) return adjusted(t);
  const said = people(t) ?? talk(t);
  if (said) return said;
  if (/shotList/.test(t.slice(-4000)) && /beatSheet/.test(t.slice(-4000))
    && !/"youngest"/.test(t.slice(-400))) {
    list ??= shotList();
    return list.replace('"shot":"s1"', '"shot":"s1","hardest":true');
  }
  if (t.startsWith('--- the draft ---')) {
    const note = { breaks: false, why: 'Not lettering on the picture.' };
    return JSON.stringify({ findings: [], notes: [0, 1, 2, 3, 4, 5]
      .map((index) => ({ index, ...note })) });
  }
  if (/under21|"people"/.test(t)) {
    return '{"people":false,"under21":false,"why":""}';
  }
  if (/--- draft ---|--- the made thing ---|"adjustments"/.test(t)) {
    return reviewed(t);
  }
  if (/"settled"/.test(t)) return yes('I accept it.', { settled: true });
  return prompt(t);
}
