// Who writes a preview's picture prompt (LEDGER 4ty, 4tz, 4yh): the
// generation-specialist, on its own model, as a recorded call with the
// maker's guides opened whole. A second reading against the same guides
// adjusts it. Code supplies the exact facts, cuts the screen crops from
// the real files and refuses a picture whose prompt has no such record.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT = new URL('../../', import.meta.url);
const sharp = createRequire(new URL('packages/asset-pipe/package.json',
  ROOT))('sharp');

export const GUIDES = [
  'docs/benchmarks/makers/picture-nano-banana-3.md',
  'docs/benchmarks/makers/picture-nano-banana-3-road.md',
  'skills/generation-specialist/frameworks/makers-picture-nano-banana.md',
  'skills/media-generation/still-requests.md',
  'skills/website-guide/minimum-bar.md',
  'skills/website-guide/owner-guide.md',
  'skills/website-guide/owner-guide-2.md'];
export const WRITER_SEAT = 'generation-specialist';
export const writerModel = () => JSON.parse(fs.readFileSync(new URL(
  'org/runtime.json', ROOT), 'utf8')).models[WRITER_SEAT];

const list = (v) => (Array.isArray(v) ? v : []);
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const flat = (s) => String(s).replace(/[*_`>#-]+/g, ' ')
  .replace(/\s+/g, ' ').trim().toLowerCase();
const guideText = () => GUIDES.map((f) => ({ file: f,
  text: fs.readFileSync(new URL(f, ROOT), 'utf8') }));

export const SYSTEM = 'You are the generation specialist of a UAE '
  + 'agency. You write the prompt one picture maker receives. Follow the '
  + 'guides given whole below. Answer JSON only.';

const HOW = 'Describe the scene as a photographer would: subject, place, '
  + 'light, lens, material, composition and mood, in flowing sentences. '
  + 'Say each reference\'s job, naming it "Reference N". Use few and large '
  + 'letters. For each device choose a close, legible crop of the real '
  + 'screen with a handful of big words: a whole dashboard shrunk to a '
  + 'corner cannot survive. Drawings are fine lines without text. Say what '
  + 'is wanted; keep "never" and "no" out. The card\'s idea, headline and '
  + 'lead stay as they are. One 16:9 first screen, scene, layout and text '
  + 'designed together, ending at the foot of the hero, in Latin script.';

const SHAPE = '{"prompt":"...","crops":[{"screen":"<id>","box":[x,y,w,h],'
  + '"words":["..."]}],"followed":["a guide line quoted word for word"]}. '
  + '"box" is the crop of that screen file in fractions of its width and '
  + 'height; code cuts it from the real file and sends it as the '
  + 'reference. "followed": at least three lines of the guides.';

const PRODUCT_SCREEN = /^projects-/;
/** What one screen reference is for. */
const screenJob = (id) => (PRODUCT_SCREEN.test(id)
  ? `the real MubinFlow - Projects screen (${id}), cropped; it stands `
    + 'where the card puts Projects, beside or in place of the drawing'
  : `the crop of the real screen ${id}, shown as supplied, standing where `
    + 'the card puts its product');

/** What the picture must carry: the exact lettering and references. */
export function briefOf(card, facts, screenIds) {
  return { lettering: [card.headline, card.lead, ...facts.products,
    ...list(facts.marks), ...facts.actions],
  refs: ['the official wordmark, placed exactly as supplied, flat',
    ...screenIds.map(screenJob)], screenIds };
}

const facts2text = (card, b) => `## The card\n${['idea', 'firstScreen',
  'headline', 'lead', 'look', 'motion'].map((f) => `${f}: ${card[f] ?? ''}`)
  .join('\n')}\n\n## Lettering, exactly, each once, quoted in the prompt\n${
  b.lettering.map((l) => `"${l}"`).join('\n')}\n\n## References, in order\n${
  b.refs.map((r, i) => `Reference ${i + 1}: ${r}`).join('\n')}${card.note
    ? `\n\n## The ranking's note on this card\n${card.note}\nAnswer in the `
    + 'picture whatever in it is about the picture; the idea, headline and '
    + 'lead stay.' : ''}`;

const guides = () => guideText().map((g) => `## Guide ${g.file}\n${g.text}`)
  .join('\n\n');

/** The writer's task; `fix`: faults of the last prompt or picture. */
export const writeTask = (card, b, fix = []) => `${guides()}\n\n${
  facts2text(card, b)}\n\n## How\n${HOW}${fix.length ? `\n\nCorrect exactly `
  + `these faults of the last attempt: ${fix.join('; ')}.` : ''}\n\n`
  + `Answer JSON only: ${SHAPE}`;

export const reviewTask = (card, b, draft) => `${guides()}\n\n${
  facts2text(card, b)}\n\n## How\n${HOW}\n\n## The draft\n${
  JSON.stringify(draft)}\n\nRead the draft against the guides and the card. `
  + 'Answer JSON only: the draft with every adjustment applied, as '
  + `${SHAPE} plus "adjustments": ["each change and why"] (empty when the `
  + 'draft stands).';

const json = (text) => {
  try { return JSON.parse(/\{[\s\S]*\}/.exec(String(text))[0]); } catch {
    return null;
  }
};

const boxOk = ([x, y, w, h] = []) => [x, y, w, h].every(Number.isFinite)
  && x >= 0 && y >= 0 && w >= 0.15 && h >= 0.1 && x + w <= 1.001
  && y + h <= 1.001 && (w <= 0.8 || h <= 0.8);

/** What code holds a written prompt to. */
export function promptFaults(written, b) {
  if (typeof written?.prompt !== 'string' || !written.prompt.trim()) {
    return ['the answer holds no prompt'];
  }
  const p = written.prompt;
  const corpus = flat(guideText().map((g) => g.text).join('\n'));
  const followed = list(written.followed);
  return [...b.lettering.filter((l) => !p.includes(l))
    .map((l) => `the lettering "${l}" is not quoted exactly`),
  ...b.refs.map((_, i) => `Reference ${i + 1}`)
    .filter((r) => !p.includes(r)).map((r) => `${r} is given no job`),
  ...b.screenIds.filter((id) => !boxOk(list(written.crops)
    .find((c) => c.screen === id)?.box)).map((id) => `the screen ${id} has `
    + 'no close crop'),
  ...((p.match(/\b(never|no|not)\b/gi) ?? []).length > 4
    ? ['say what is wanted, not a list of bans'] : []),
  ...(followed.length >= 3 && followed.every((l) => flat(l).length > 15
    && corpus.includes(flat(l))) ? []
    : ['"followed" must quote at least three lines of the guides'])];
}

/** Why a picture may not be paid: its prompt has no record of a writer
 * and a second reading on the guides. */
export function recordFaults(record, prompt) {
  if (!record) return ['the prompt has no written record (4ty, 4tz)'];
  const have = list(record.guides).map((g) => g.file);
  return [...GUIDES.filter((g) => !have.includes(g))
    .map((g) => `the prompt's record lacks the guide ${g} (4tz)`),
  ...(record.model === writerModel() ? []
    : ['the prompt was not written on the generation specialist\'s model']),
  ...(record.writerCallId && record.reviewCallId ? []
    : ['the prompt\'s record lacks its writer or second-reading call']),
  ...(list(record.followed).length ? []
    : ['the prompt\'s record names no guide line followed']),
  ...(record.promptSha === sha(prompt) ? []
    : ['the prompt sent is not the prompt on record'])];
}

/** One write and its second reading: { prompt, crops, record } or
 * { faults }. `ask` answers both calls; `cost(r)` counts each. */
async function once(card, b, d, files, fix) {
  const call = async (prompting, task, step) => {
    const r = await d.ask({ model: writerModel(), system: SYSTEM, task,
      files, step, prompting, card: card.id, brief: b });
    d.cost(r.costUsd ?? 0);
    return { ...r, got: json(r.text) };
  };
  const draft = await call('write', writeTask(card, b, fix), 'preview-prompt');
  if (!draft.got) return { faults: ['the writer gave no readable answer'] };
  const second = await call('review', reviewTask(card, b, draft.got),
    'review');
  if (!second.got) return { faults: ['the second reading gave no answer'] };
  const final = { ...draft.got, ...second.got };
  const faults = promptFaults(final, b);
  if (faults.length) return { faults };
  const record = { seat: WRITER_SEAT, model: writerModel(),
    writerCallId: draft.callId, reviewCallId: second.callId,
    guides: guideText().map((g) => ({ file: g.file, sha256: sha(g.text) })),
    followed: final.followed, adjustments: list(second.got.adjustments),
    crops: list(final.crops), promptSha: sha(final.prompt) };
  return { prompt: final.prompt, crops: record.crops, record };
}

/** The written prompt of one card, asked a second time with the faults
 * code found. { prompt, crops, record } or { faults }. */
export async function writePrompt(card, b, d, files, fix = []) {
  const first = await once(card, b, d, files, fix);
  return first.faults ? once(card, b, d, files, [...fix, ...first.faults])
    : first;
}

/** The crop of a real screen file, its pixels unaltered (PNG). */
export async function cropOf(file, [x, y, w, h]) {
  const { width, height } = await sharp(file).metadata();
  const left = Math.round(x * width);
  const top = Math.round(y * height);
  return sharp(file).extract({ left, top,
    width: Math.min(width - left, Math.round(w * width)),
    height: Math.min(height - top, Math.round(h * height)) }).png()
    .toBuffer();
}

export const recordPath = (dir) => path.join(dir, 'prompt-record.json');

/** The writer's recorded stand-in (USD 0): a prompt of the right form. */
export function standInWriter({ brief: b, prompting }) {
  const lines = guideText()[0].text.split('\n')
    .map((l) => l.replace(/^[-*#\s]+/, '')).filter((l) => l.length > 40);
  return { callId: `stand-in-${prompting}`, costUsd: 0,
    text: JSON.stringify({ prompt: ['A desk in soft window light, seen '
      + 'through a 50mm lens.', ...b.refs.map((r, i) => `Reference ${i + 1} `
      + `is ${r}.`), ...b.lettering.map((l) => `It reads "${l}".`)].join(' '),
    crops: b.screenIds.map((screen) => ({ screen, box: [0, 0, 0.5, 0.5],
      words: [] })), followed: lines.slice(0, 3), adjustments: [] }) };
}
