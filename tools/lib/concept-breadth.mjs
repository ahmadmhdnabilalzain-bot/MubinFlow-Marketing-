// The breadth gates of the five approved concepts (LEDGER 4ku): five
// different headlines, five different one-line messages, no product
// screen in more than two, at least three strategy statements, and
// "product-led" means the real product or real output made with it.
// Gates only: code never holds what an agent writes (LEDGER 4le).
const list = (v) => (Array.isArray(v) ? v : []);
const norm = (v) => String(v ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,
  ' ').trim();

export const SCREEN_MAX = 2;
export const STATEMENTS_MIN = 3;
export const SHOWS = ['product', 'output'];

/** Each value of `pick` with the ids of the concepts that carry it. */
function shared(concepts, pick) {
  const by = new Map();
  for (const c of concepts) {
    for (const v of new Set(pick(c).map(norm).filter(Boolean))) {
      by.set(v, [...(by.get(v) ?? []), c.id]);
    }
  }
  return [...by].map(([v, ids]) => ({ v, ids }));
}

/** Why the five say the same thing: a shared headline or message, a
 * screen in more than two, fewer than three statements. [] otherwise. */
export function breadthProblems(approved) {
  const out = [];
  for (const k of ['headline', 'message']) {
    for (const c of approved) {
      if (norm(c[k]) === '') out.push(`concept ${c.id}: no ${k}`);
    }
    for (const { v, ids } of shared(approved, (c) => [c[k]])) {
      if (ids.length > 1) {
        out.push(`concepts ${ids.join(', ')}: share the ${k} "${v}"; five `
          + 'concepts say five different things');
      }
    }
  }
  const screens = shared(approved, (c) => list(c.product?.screenIds));
  for (const { v, ids } of screens) {
    if (ids.length > SCREEN_MAX) {
      out.push(`concepts ${ids.join(', ')}: share the screen "${v}"; no `
        + `screen is in more than ${SCREEN_MAX}`);
    }
  }
  const said = new Set(approved.map((c) => String(c.statement ?? '')
    .trim()).filter(Boolean));
  if (said.size < STATEMENTS_MIN) {
    out.push(`concepts: the five carry ${said.size} strategy statements, `
      + `at least ${STATEMENTS_MIN}`);
  }
  return out;
}


/** Why a concept is not product-led as it claims: it must show the real
 * product or real output made with it, and name what it shows. An app
 * screen is not required. */
export function productProblems(c) {
  const p = c.product ?? {};
  const shows = SHOWS.includes(p.shows);
  const out = [];
  if (Boolean(p.led) !== shows) {
    out.push(`concept ${c.id}: product-led shows the real product or real `
      + 'output; a concept that shows neither is not product-led');
  }
  if (shows && list(p.screenIds).length === 0) {
    out.push(`concept ${c.id}: it shows ${p.shows} and names none`);
  }
  return out;
}

/** The concepts that meet the product floor: led, and showing one of
 * the two. */
export const productLed = (approved) => approved.filter((c) =>
  c.product?.led === true && SHOWS.includes(c.product?.shows));
