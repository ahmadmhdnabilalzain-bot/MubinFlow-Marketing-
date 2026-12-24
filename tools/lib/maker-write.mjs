// What the maker prompt writer is told (5bq, 4tz): the picked model's
// guide pages, the realism guide and the lines that bind every film and
// picture; the brand and the brief come in the message. Nothing else of
// the agency's knowledge rides on the call, so it is cheap and cached.
// The gateway lets exactly this shape through its knowledge door.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './craft-handover.mjs';
import { sha16 } from './knowledge-pool.mjs';
import { requiredGuides } from './prompt-record.mjs';
import { bindingPage } from './rule-binding.mjs';

export const SYSTEM = 'You are the generation specialist of a UAE agency. '
  + 'You write the prompt one maker receives, following its guide pages.';
const REALISM = 'skills/media-generation/photographed-people.md';

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/** The guide lines a record may quote, numbered from 1 in this order. */
export const guideLines = (maker) => [...new Set(requiredGuides(maker)
  .flatMap((f) => read(f).split('\n'))
  .map((l) => l.trim()).filter((l) => l.length > 40))];

/** A guide page with each line a record may quote marked `[n]`. */
const numbered = (file, lines) => read(file).split('\n').map((l) => {
  const at = lines.indexOf(l.trim());
  return at < 0 ? l : `[${at + 1}] ${l}`;
}).join('\n');

export const writerSystem = (maker) => {
  const lines = guideLines(maker);
  return [SYSTEM, bindingPage(ROOT),
    `## Realism guide ${REALISM}\n${read(REALISM)}`,
    ...requiredGuides(maker).map((f) => `## Guide ${f}\n${
      numbered(f, lines)}`),
    'Where a "followed" list is asked for, give the numbers in square '
      + 'brackets of one to three guide lines you followed.'].join('\n\n');
};

/** A record's followed lines: numbers become the lines themselves, so
 * the quote is exact; words are kept as given. */
export const quoted = (maker, followed) => {
  const lines = guideLines(maker);
  return (Array.isArray(followed) ? followed : [])
    .map((x) => (Number.isInteger(x) ? lines[x - 1] : x))
    .filter((x) => typeof x === 'string');
};

/** Whether a call is a maker write by what it sends; never by a label. */
export function isMakerWrite({ system, maker, files, guides }) {
  if (files?.length || guides?.length || !maker) return false;
  let own;
  try { own = writerSystem(maker); } catch (e) {
    if (/no maker page/i.test(e.message)) return false;
    throw e;
  }
  return String(system).startsWith(own);
}

/** For the gateway: what a maker write carries and what its line records.
 * Null when the call may not use this path. */
export function makerWriteCall(spec) {
  const w = spec.makerWrite;
  if (spec.provider !== 'anthropic' || !w || !isMakerWrite(w)) return null;
  return { k: { prefix: '' }, door: { delivered: true,
    kind: 'maker-write', sectionsSha: sha16(w.system) } };
}
