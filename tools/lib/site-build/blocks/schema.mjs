// The small part of JSON Schema the blocks' content is told in. Counts
// have a floor (a comparison needs rows) and never a ceiling: a length
// is an aim, the layout wraps.
const kind = (v) => (Array.isArray(v) ? 'array' : typeof v);

/** Why `v` does not fit `s`; [] when it does. */
export function fitFaults(s, v, at = 'content') {
  if (s.type && kind(v) !== s.type) return [`${at}: not a ${s.type}`];
  const out = [];
  if (s.minLength && v.length < s.minLength) out.push(`${at}: empty`);
  if (s.type === 'array') {
    if (v.length < (s.minItems ?? 0)) out.push(`${at}: too few`);
    v.forEach((x, i) => out.push(...fitFaults(s.items, x, `${at}[${i}]`)));
  }
  if (s.type === 'object') {
    for (const k of s.required ?? []) {
      if (v[k] === undefined) out.push(`${at}.${k}: missing`);
    }
    for (const [k, p] of Object.entries(s.properties ?? {})) {
      if (v[k] !== undefined) out.push(...fitFaults(p, v[k], `${at}.${k}`));
    }
  }
  return out;
}

export const text = { type: 'string', minLength: 1 };
export const many = (items, minItems = 1) => ({ type: 'array', items,
  minItems });
export const shape = (properties, required = Object.keys(properties)) => ({
  type: 'object', properties, required });
/** What every block's content opens with. */
export const opens = (more) => shape({ title: text, intro: many(text, 0),
  ...more });
