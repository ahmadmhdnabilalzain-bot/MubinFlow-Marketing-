// The section blocks a page plan may pick (docs/plan/block-library.md).
// Each reads one section's own nodes (and, for proof and prices, only
// what the order has on file), says when it fits and when not, and
// carries its own stylesheet, sent only with a page that places it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { fitFaults } from './schema.mjs';
import bento from './bento.mjs';
import compare from './compare.mjs';
import figures from './figures.mjs';
import object from './object.mjs';
import pricing from './pricing.mjs';
import proof from './proof.mjs';
import story from './story.mjs';
import beforeAfter from './switch.mjs';
import timeline from './timeline.mjs';

export const BLOCKS = Object.fromEntries([bento, compare, figures, object,
  pricing, proof, story, beforeAfter, timeline].map((b) => [b.id, b]));

/** The block's content for these nodes, or null when it cannot be made.
 * `given`: { screen, filed }. */
export function contentOf(id, nodes, given = {}) {
  const b = BLOCKS[id];
  if (!b || (b.screen === 'required' && !given.screen)) return null;
  const d = b.read(nodes, given);
  return d && !fitFaults(b.schema, d).length ? d : null;
}

export const blockFits = (id, nodes, given) => Boolean(contentOf(id, nodes,
  given));

/** One block as a section. `p`: { n, lang, screen, filed, acts }. */
export function blockSection(id, nodes, p) {
  const data = contentOf(id, nodes, p);
  return `<section class="sec blk blk-${id}" id="s${p.n}">\n`
    + `<div class="wrap">\n${BLOCKS[id].html(data, p)}\n</div>\n</section>`;
}

const css = (name) => fs.readFileSync(new URL(`${name}.css`,
  import.meta.url), 'utf8');

/** The corner and rule of this client's blocks, from its own colours, so
 * two clients' pages are not cut to one shape. */
export function cutOf(theme) {
  const n = crypto.createHash('sha256')
    .update(`${theme.accent}${theme.bg}`.toLowerCase()).digest()[0] % 3;
  return ['2px', '14px', '28px'][n];
}

/** The stylesheet of the blocks a page places; '' when it places none. */
export function blockCss(ids, theme, footer) {
  const used = [...new Set(ids)].filter((id) => BLOCKS[id]);
  if (footer === 'index') used.push('footer');
  if (!used.length) return '';
  return [`:root{--bk-r:${cutOf(theme)};--accent-text:${theme.accentText}}`,
    css('common'), ...used.map(css)].join('\n');
}

/** The rules a page plan is told, one line per block it may use. */
export const blockGuide = (ids) => [...new Set(ids)].filter((id) => BLOCKS[id])
  .map((id) => `- ${id}: use when ${BLOCKS[id].when}; not when ${
    BLOCKS[id].not}.`).join('\n');
