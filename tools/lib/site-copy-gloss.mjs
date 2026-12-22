// The literal English of the Arabic a client reads (W-SITE-DOCS): where
// the gate or a revision changed the Arabic, the gloss is written again
// from the final text, all pages in one call.
import { LEGAL } from './site-facts.mjs';
import { seatRepaired } from './site-seat.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const MAX = 2000;

const RULES = 'You give the literal English of each Arabic website text, '
  + 'sentence for sentence, keeping every "#", "##" and "---" line. Add '
  + 'nothing and improve nothing. Answer one JSON object '
  + '{"glosses":[{"key","gloss"}]}.';

const said = (a, key) => String(list(a.glosses)
  .find((g) => g.key === key)?.gloss ?? '').trim();

const faultsOf = (keys) => (a) => keys.flatMap((key) => {
  const gloss = said(a, key);
  return gloss && gloss.length <= MAX ? [] : [{ field: 'glosses',
    fault: `${key}: needs a gloss of at most ${MAX} characters` }];
});

/** Map of key to gloss. `texts`: [{ key, arabic }]; no call for none. */
export async function glossesOf(ctx, facts, texts, step = 'gloss') {
  if (texts.length === 0) return new Map();
  const keys = texts.map((t) => t.key);
  const a = await seatRepaired(ctx, { role: 'copywriter', step,
    system: RULES, facts, task: JSON.stringify(texts) }, faultsOf(keys));
  return new Map(keys.map((key) => [key, said(a, key)]));
}

const keyOfPath = (p) => (p === '/' ? 'home' : p.slice(1));

/** The body with a new gloss wherever its final Arabic, filed lines and
 * all, is no longer the Arabic of `before`. A legal page's is its own. */
export async function reglossedBody(ctx, facts, before, body, version) {
  const was = new Map(before.pages.map((p) => [p.path, p.arabic]));
  const stale = body.pages.filter((p) => !LEGAL.test(p.heading)
    && p.arabic !== was.get(p.path))
    .map((p) => ({ key: keyOfPath(p.path), arabic: p.arabic }));
  const said = await glossesOf(ctx, facts, stale, `gloss-v${version}`);
  return { ...body, pages: body.pages.map((p) => {
    const gloss = said.get(keyOfPath(p.path));
    return gloss ? { ...p, gloss } : p;
  }) };
}
