// The register's state before this work: which rows were already held
// by code. A row counts as code "before" when every gate it names was in
// the repository before the register (the 13 original UI gates, the SEO
// gates, the site check, the product-name rules, the Arabic and judging
// gates) and it is not a planned or pre-make row. Ledger and mistake
// rows keep the ledger map's own grade, so they are the same before and
// after, except the rows an override lifted.
import { OVERRIDE } from './rules-map-override.mjs';

const OLD_UI = new Set(['svg-art', 'pure-black', 'off-band-void',
  'neon-gradient', 'neon-glow', 'arabic-tracking', 'arabic-body',
  'banned-fonts', 'stock-photos', 'emoji-icons', 'decorative-3d',
  'webgl-budget', 'image-gateway']);
const OLD_OTHER = new Set(['site-states', 'site-pure-colour',
  'site-preloader', 'site-vitals', 'product-names', 'product-arabic-name',
  'product-logo', 'product-self-serve', 'product-live',
  'no-gemini-arabic', 'dialect-markers', 'copy-gate', 'judging-hold',
  'mistakes-register']);

const NEW_SEO = new Set(['bing-verify', 'keyword-stuffing', 'thin-pages',
  'brand-hub', 'faq-present', 'glossary']);
const old = (g) => OLD_UI.has(g) || OLD_OTHER.has(g)
  || (g.startsWith('seo:') && !NEW_SEO.has(g.slice(4)));

/** True when the row was held by code before the register. */
export function wasCode(r) {
  if (r.check !== 'code' || r.planned) return false;
  if (r.id.startsWith('L-')) return !OVERRIDE[r.source.ledger];
  if (r.id.startsWith('am-')) return true;
  return (r.gate ?? []).length > 0 && r.gate.every(old);
}
