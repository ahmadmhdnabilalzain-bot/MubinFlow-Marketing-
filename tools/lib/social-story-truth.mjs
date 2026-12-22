// What a story says must hold against its own film and the order's facts:
// a yes that the film's dates contradict is refused, and the close says
// what to do next in the brand's own filed words when the facts hold them.

const list = (x) => (Array.isArray(x) ? x : []);
const rowText = (s) => list(s?.rows).map((r) => `${r.label} ${r.value}`);
const said = (beats) => beats.flatMap((b) => [b.words,
  ...rowText(b.show), ...list(b.show?.cards).map((c) => c.text),
  ...list(b.show?.messages).map((m) => m.text)]).join('\n');

const LAPSES = new RegExp('\\b(ends?|expires?|expiring|lapses?|runs? out)'
  + '\\b[^.?!\\n]{0,24}\\b(today|tonight|at midnight)\\b', 'i');
const AFTER = new RegExp('\\b(tomorrow|next (week|month)|on (sun|mon|tues|'
  + 'wednes|thurs|fri|satur)day)\\b', 'i');
const ASKS = /\?|^(is|are|am|will|can|does|do)\b/i;
const YES = /^\s*(yes|yeah|sure|of course|absolutely|you are|it is)\b/i;

/** A "yes" about a later day to a cover the film says ends first. */
export function answerFaults(beats) {
  if (!LAPSES.test(said(beats))) return [];
  let open = null;
  const out = [];
  beats.forEach((b, i) => list(b.show?.messages).forEach((m) => {
    if (m.side === 'them') {
      open = AFTER.test(m.text) && ASKS.test(m.text) ? m.text : null;
    } else if (open) {
      if (YES.test(m.text)) out.push(`beat ${i + 1}: "${m.text}" is not `
        + `true: the film says it ends today, and "${open}" asks about `
        + 'after that. Answer by the film\'s own dates (for example "Not '
        + 'yet: renew tonight and you are covered")');
      open = null;
    }
  }));
  return out;
}

const CTA = new RegExp('(?:^|[.!?]\\s+)((?:book|request|arrange|call|'
  + 'message|whatsapp|visit|contact|get in touch|ask for|start|try)\\b'
  + '[^.!?\\n]{3,90})', 'im');
const flat = (t) => String(t ?? '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** The close's `action`: the brand's filed words, and there when filed. */
export function actionFaults(beats, facts) {
  const end = beats.at(-1)?.show ?? {};
  const action = flat(end.action);
  if (action) {
    return ` ${flat(facts)} `.includes(` ${action} `) ? []
      : [`the close's action "${end.action}" is not in the brief's own `
        + 'words: copy them, or leave `action` out'];
  }
  const filed = CTA.exec(String(facts ?? ''))?.[1];
  return filed ? ['the close says nothing to do next: give `action` on the '
    + `end beat in the brief's own words, such as "${filed.trim()}"`] : [];
}
