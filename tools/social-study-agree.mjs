// The check that needs no frames (LEDGER 4ox): Claude never sees a
// frame cut from a film, so what Gemini says about a reel is kept as
// fact only when two independent Gemini passes agree on it, or when
// it matches the public embed (caption, audio credit). Anything else
// is "unverified": the report may name it, never state it as fact.

const norm = (s) => String(s).toLowerCase().normalize('NFKD')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** The quoted strings of a text (double, curly and single quotes; a
 * single quote only where no letter touches it, so apostrophes stay),
 * at least two characters, normalised. */
export function quoted(text) {
  const out = [];
  const re = new RegExp('"([^"]{2,160})"|\\u201c([^\\u201d]{2,160})\\u201d|'
    + "(?<![\\p{L}\\p{N}])'([^']{2,160})'(?![\\p{L}\\p{N}])", 'gu');
  for (const m of String(text ?? '').matchAll(re)) {
    const n = norm(m[1] ?? m[2] ?? m[3]);
    if (n) out.push(n);
  }
  return out;
}

/** Every claim of a sheet worth checking: the quoted words of its
 * sections and timeline, and each four-digit year. */
export function claimsOf(note) {
  const text = [...Object.values(note?.sections ?? {}),
    ...(note?.timeline ?? []).map((e) => e.what)].join('\n');
  const years = text.match(/\b(19|20)\d\d\b/g) ?? [];
  return [...new Set([...quoted(text), ...years])];
}

/** { kept, unverified } for two passes and the embed facts. A claim is
 * kept when both passes make it, or when the embed text holds it. */
export function agree(a, b, embed = '') {
  const A = new Set(claimsOf(a));
  const B = new Set(claimsOf(b));
  const e = norm(embed);
  const all = new Set([...A, ...B]);
  const kept = [];
  const unverified = [];
  for (const c of all) {
    (A.has(c) && B.has(c) || (e && e.includes(c)) ? kept : unverified)
      .push(c);
  }
  return { kept: kept.sort(), unverified: unverified.sort() };
}

/** The sheet as Claude is given it: the sections and the timeline. */
export function sheetText(note) {
  if (!note) return '(no sheet: the film could not be described)';
  const lines = (note.timeline ?? []).map((e) => `${e.start}-${e.end} s: `
    + e.what);
  const secs = Object.entries(note.sections ?? {}).map(([k, v]) => `${k}: `
    + v);
  return [`Length ${note.measured?.durationS} s, ${note.measured
    ?.cutCount} cuts (measured by code).`, ...secs, ...lines].join('\n');
}
