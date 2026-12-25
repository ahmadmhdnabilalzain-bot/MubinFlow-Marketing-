// The four moments of an opening (LEDGER 5cd): on arrival, as the
// pointer moves, on hover or focus, on press. Each says what moves, the
// phone's answer, the reduced-motion answer and a figure,
// or that nothing moves and why. The builder gets all four whole; a
// build that lacks one is refused with the moment's name.
export const MOMENTS = ['arrival', 'pointer', 'hover-focus', 'press'];
export const NAMES = { arrival: 'on arrival',
  pointer: 'as the pointer moves', 'hover-focus': 'on hover or focus',
  press: 'on press' };
/** The words a concept card's motion names them by. */
export const CARD_LABELS = ['Arrival:', 'Pointer:', 'Hover:', 'Press:'];
export const CARD_ASK = ' `motion` gives the four moments of the '
  + `opening, each begun with its word: ${CARD_LABELS.join(' ')} one short `
  + 'line each with its figure and the phone\'s answer ("phone ..."); '
  + 'where nothing moves, write nothing, why, and the phone\'s answer.';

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

/** The exact facts of a card that code may refuse. */
export const cardExactFaults = (card) => cardMomentFaults(card.motion);

export const MOMENTS_TASK = 'Name the four moments of this opening for '
  + 'the picked concept. Each: "does" (what moves and how far), "phone", '
  + '"reduced" (reduced motion) and "figure" (an angle, distance or '
  + 'time). Where nothing moves: {"nothing":true,"reason":"..."}. '
  + 'Answer {"moments":{"arrival":{...},"pointer":{...},"hover-focus":'
  + '{...},"press":{...}}}';

const said = (v, n = 8) => String(v ?? '').trim().length >= n;

function oneFaults(id, m) {
  const at = `the "${NAMES[id]}" moment`;
  if (!m || typeof m !== 'object') return [`${at} is missing`];
  if (m.nothing === true) {
    return said(m.reason, 15) ? [] : [`${at}: nothing moves, say why`];
  }
  const out = ['does', 'phone', 'reduced'].filter((k) => !said(m[k]))
    .map((k) => `${at}: no "${k}" answer`);
  return /\d/.test(String(m.figure ?? '')) ? out
    : [...out, `${at}: no figure`];
}

/** Why the four moments do not stand. */
export const momentFaults = (moments) => MOMENTS
  .flatMap((id) => oneFaults(id, moments?.[id]));
