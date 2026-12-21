// Brief coverage (LEDGER 4xs): every concept carries every item the
// signed brief lists, for every client and every service. A brief
// priority sets only emphasis (size, order, space), never scope. The
// door refuses a concept that leaves an item out, and a first screen
// that neither shows every item nor says how many more there are.
const list = (v) => (Array.isArray(v) ? v : []);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const short = (p) => String(p).replace(/^.*? - /, '').trim();

/** The items of the signed brief: `order.briefItems`, else the suite
 * record's products (live, next, coming), else none. */
export function briefItemsOf(order, suite) {
  if (list(order?.briefItems).length > 0) return order.briefItems;
  return [...new Set([...list(suite?.live), ...list(suite?.next),
    ...list(suite?.coming)])];
}

const text = (v) => {
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v.map(text).join('\n');
  if (v && typeof v === 'object') return Object.values(v).map(text)
    .join('\n');
  return '';
};
const has = (t, item) => new RegExp(`\\b${esc(short(item))}\\b`, 'i')
  .test(t);

/** The faults of one concept against the brief's items; [] when it
 * carries them all. Items are matched by their short name. */
export function coverageFaults(c, items, { liveOnly = false } = {}) {
  const all = list(items);
  if (all.length === 0) return [];
  const at = `concept ${c.id}`;
  const whole = [c.headline, c.centralIdea, c.message, c.leadBelief,
    c.heroTreatment, c.shows, c.productAndWork, c.layout, c.pagePicture,
    c.suite].map(text).join('\n');
  const out = all.filter((i) => !has(whole, i)).map((i) => `${at}: the `
    + `brief lists "${short(i)}" and the concept leaves it out; every `
    + 'concept carries the whole brief (4xs)');
  const first = [c.heroTreatment, c.shows, c.pagePicture?.prompt,
    list(c.layout).slice(0, 2)].map(text).join('\n');
  const left = all.filter((i) => !has(first, i));
  const more = /\+\s*(\d+)\s+(?:more|coming soon)/i.exec(first);
  const counted = !liveOnly && more && Number(more[1]) >= left.length;
  if (left.length > 0 && !counted) {
    // a live-only site (4ya) never shows a "+N" count: name them all
    out.push(`${at}: the first screen leaves ${left.length} of the `
      + `${all.length} brief items out; show them all${liveOnly ? ''
        : ` or say "+${left.length} more"`} (4xs${liveOnly ? ', 4ya'
        : ''})`);
  }
  return out;
}
