// What a client or visitor reads never carries our amendment numbers.
const REF = /\s*\((?:see )?Amendments? \d+(?:(?:,| and| to) \d+)*\)/g;
const LEAD = /\((?:see )?Amendments? \d+(?:(?:,| and| to) \d+)*:\s*/g;
export const AMENDMENT = /\bAmendments? \d/;

/** `v` with every "(Amendment n)" taken out of its strings. */
export function clientWords(v) {
  if (typeof v === 'string') return v.replace(REF, '').replace(LEAD, '(');
  if (Array.isArray(v)) return v.map(clientWords);
  if (v === null || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v)
    .map(([k, x]) => [k, clientWords(x)]));
}
