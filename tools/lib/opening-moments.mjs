// The four moments of an opening (LEDGER 5cd): on arrival, as the
// pointer moves, on hover or focus, on press. Each says what moves, the
// phone's answer, the reduced-motion answer and a figure from a study,
// or that nothing moves and why. The builder gets all four whole; a
// build that lacks one is refused with the moment's name.
import { holds } from './study-lines.mjs';

export const MOMENTS = ['arrival', 'pointer', 'hover-focus', 'press'];
export const NAMES = { arrival: 'on arrival',
  pointer: 'as the pointer moves', 'hover-focus': 'on hover or focus',
  press: 'on press' };
/** The words a concept card's motion names them by. */
export const CARD_LABELS = ['Arrival:', 'Pointer:', 'Hover:', 'Press:'];
export const CARD_ASK = ' `motion` gives the four moments of the '
  + `opening, each begun with its word: ${CARD_LABELS.join(' ')} one short `
  + 'line each with its figure, as a case quoted in your `studyLines` '
  + 'writes it, '
  + 'and the phone\'s answer ("phone ..."); where nothing moves, write '
  + 'nothing, why, and the phone\'s answer. Use no other number.';

/** The moments a card's motion text does not give in full. */
export function cardMomentFaults(motion) {
  const text = String(motion);
  return CARD_LABELS.flatMap((l, n) => {
    const at = text.indexOf(l);
    const next = CARD_LABELS.slice(n + 1).map((x) => text.indexOf(x))
      .find((i) => i > at) ?? text.length;
    const part = at < 0 ? '' : text.slice(at + l.length, next);
    if (!part.trim()) return [`the card's motion does not name "${l}"`];
    return [...(/phone/i.test(part) ? [] : [`"${l}" no phone answer`]),
      ...(/\d|nothing/i.test(part) ? [] : [`"${l}" no figure`])];
  });
}

const flat = (t) => String(t).replace(/\s+/g, ' ').trim().toLowerCase();

/** The studies a card's quoted lines come from. */
const named = (card, studies) => String(card.studyLines ?? '')
  .split(/\s*(?:\|\||\n)\s*/).filter(Boolean)
  .flatMap((line) => {
    const id = /^([a-z0-9-]+)(?: \(this sector\))?\s*[:-]/.exec(line)?.[1];
    if (studies.has(id)) return [studies.get(id)];
    const words = flat(line);
    return [...studies.values()].filter((t) => flat(t).includes(words));
  });

/** Why the card's figures do not stand: each is in a study it names. */
export function cardStudyFaults(card, studies) {
  const figures = String(card.motion).replace(/\{[^}]*\}/g, '')
    .match(/\d+(?:[.,]\d+)*/g) ?? [];
  if (!figures.length) return [];
  const texts = named(card, studies);
  if (!texts.length) {
    return ['the card gives figures and its studyLines name no study'];
  }
  return figures.filter((f) => !texts.some((t) => holds(t, f)))
    .map((f) => `the figure "${f}" is in no study the card names`);
}

/** The exact facts of a card that code may refuse. */
export const cardExactFaults = (card, studies) => [
  ...cardMomentFaults(card.motion), ...cardStudyFaults(card, studies)];

export const MOMENTS_TASK = 'Name the four moments of this opening for '
  + 'the picked concept. Each: "does" (what moves and how far), "phone", '
  + '"reduced" (reduced motion), "study" (the id of one of the cases '
  + 'opened for you, as its heading writes it) and "figure" (an angle, '
  + 'distance or time, copied exactly as that case writes it). Where '
  + 'nothing moves: {"nothing":true,"reason":"..."}. '
  + 'Answer {"moments":{"arrival":{...},"pointer":{...},"hover-focus":'
  + '{...},"press":{...}}}';

const said = (v, n = 8) => String(v ?? '').trim().length >= n;

function oneFaults(id, m, holds) {
  const at = `the "${NAMES[id]}" moment`;
  if (!m || typeof m !== 'object') return [`${at} is missing`];
  if (m.nothing === true) {
    return said(m.reason, 15) ? [] : [`${at}: nothing moves, say why`];
  }
  const out = ['does', 'phone', 'reduced'].filter((k) => !said(m[k]))
    .map((k) => `${at}: no "${k}" answer`);
  if (!/\d/.test(String(m.figure ?? ''))) return [...out, `${at}: no figure`];
  return holds(m.study, String(m.figure)) ? out
    : [...out, `${at}: "${m.figure}" is not a figure of an opened study `
      + `"${m.study}"`];
}

/** Why the four moments do not stand; `holds(study, figure)` says the
 * figure is in that opened study. */
export const momentFaults = (moments, holds) => MOMENTS
  .flatMap((id) => oneFaults(id, moments?.[id], holds));
