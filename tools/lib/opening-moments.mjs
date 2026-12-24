// The four moments of an opening (LEDGER 5cd): on arrival, as the
// pointer moves, on hover or focus, on press. Each says what moves, the
// phone's answer, the reduced-motion answer and a figure from a study,
// or that nothing moves and why. The builder gets all four whole; a
// build that lacks one is refused with the moment's name.

export const MOMENTS = ['arrival', 'pointer', 'hover-focus', 'press'];
export const NAMES = { arrival: 'on arrival',
  pointer: 'as the pointer moves', 'hover-focus': 'on hover or focus',
  press: 'on press' };
/** The words a concept card's motion names them by. */
export const CARD_LABELS = ['Arrival:', 'Pointer:', 'Hover:', 'Press:'];
export const CARD_ASK = ` \`from\` is one study of the list and the move you `
  + 'take from it, as "<id>: <move>". `motion` gives the four moments of '
  + `the opening, each begun with its word: ${CARD_LABELS.join(' ')} one `
  + 'short line each with its figure as that study writes it and the '
  + 'phone\'s answer ("phone ..."); where nothing moves, write nothing, '
  + 'why, and the phone\'s answer. Use no number that study does not.';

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

/** Why the card's study does not stand. */
export function cardStudyFaults(card, studies, holds) {
  const id = /^\s*([a-z0-9-]+)\s*:/.exec(String(card.from))?.[1];
  const text = studies.get(id);
  if (!text) return [`the card names no filed study ("${card.from}")`];
  return (String(card.motion).match(/\d+(?:[.,]\d+)*/g) ?? [])
    .filter((f) => !holds(text, f))
    .map((f) => `the figure "${f}" is not in the study ${id}`);
}

export const MOMENTS_TASK = 'Name the four moments of this opening for '
  + 'the picked concept. Each: "does" (what moves and how far), "phone", '
  + '"reduced" (reduced motion), "study" (one of the opened ids) and '
  + '"figure" (an angle, distance or time, copied exactly as that study '
  + 'writes it). Where nothing moves: {"nothing":true,"reason":"..."}. '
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
