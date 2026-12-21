// Text a client approves is never cut mid-sentence (W-SITE-DOCS): code
// keeps whole sentences; where the ones that must be there do not fit,
// the writer seat restates them within the limit, checked against them.
import { copyFaults } from './site-copy-gates.mjs';
import { seatRepaired } from './site-seat.mjs';

const RULES = 'Restate the sentences within the limit, in whole '
  + 'sentences, adding no fact. Keep every product and action name. '
  + 'Answer one JSON object {"text"}.';

/** Whole sentences only: all of `must`, then those of `may` that fit. */
export function whole(must, may, max) {
  let text = must.join(' ');
  if (text.length > max) return null;
  for (const s of may) {
    if (`${text} ${s}`.length <= max) text = `${text} ${s}`;
  }
  return text;
}

export async function sized(ctx, f, { field, must, may = [], max }) {
  const fits = whole(must, may, max);
  if (fits !== null) return fits;
  const names = (f.products ?? []).map((p) => p.name)
    .filter((n) => must.join(' ').includes(n));
  const out = await seatRepaired(ctx, { role: 'copywriter',
    step: `restate-${field}`, system: RULES, facts: f,
    task: `At most ${max} characters.\n${must.join(' ')}` }, (a) => {
    const t = String(a.text ?? '').trim();
    return [...(t && t.length <= max ? [] : [`is over ${max} characters `
      + 'or empty']), ...(/[.!?]$/.test(t) ? [] : ['ends mid-sentence']),
    ...names.filter((n) => !t.includes(n)).map((n) => `omits ${n}`),
    ...copyFaults({ text: t }, f).map((x) => x.fault)]
      .map((fault) => ({ field: 'text', fault }));
  });
  return out.text.trim();
}
