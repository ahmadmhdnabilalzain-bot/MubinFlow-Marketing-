// What the assembler checks for the scroll blocks: each works over the
// mount's own child elements, so a mount with none (or too few) is
// refused in words. Void elements and comments do not nest.
const VOID = new Set(['img', 'br', 'hr', 'input', 'source', 'meta', 'link',
  'wbr', 'area', 'col', 'embed', 'track']);
const MIN = { 'clip-reveal': 1, marquee: 1, 'scroll-hscroll': 2,
  'scroll-pin': 1 };

/** Direct child elements of a piece of markup. */
export function childCount(inner) {
  const src = inner.replace(/<!--[\s\S]*?-->/g, '');
  let depth = 0, n = 0;
  for (const m of src.matchAll(/<(\/?)([a-z][a-z0-9-]*)\b[^>]*?(\/?)>/gi)) {
    const [, close, tag, self] = m;
    if (VOID.has(tag.toLowerCase()) || self) { if (!depth) n++; continue; }
    if (close) depth--; else { if (!depth) n++; depth++; }
  }
  return n;
}

export function scrollFaults(d, props, inner) {
  const min = MIN[d.id];
  if (!min) return [];
  const n = childCount(inner);
  const out = [];
  if (n < min) out.push(`${d.id}: the mount must hold ${min === 1 ? 'its '
    + 'content' : `at least ${min} children`} as child elements `
    + `(${n} found); it works over the mount's own children`);
  if (d.id === 'scroll-pin' && props.steps === true && n > 8) {
    out.push(`${d.id}: with steps, at most 8 children (each appears in `
      + 'turn on one screen)');
  }
  return out;
}
