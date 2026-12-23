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
import sectionB from './section-b.mjs';
import { DIRECTIONS } from './direction.mjs';

export const BLOCKS = Object.fromEntries([bento, compare, figures, object,
  pricing, proof, story, beforeAfter, timeline, ...sectionB]
  .map((b) => [b.id, b]));
const OWN_B = new Set(sectionB.map((b) => b.id));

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
  const how = DIRECTIONS.includes(p.direction) ? p.direction : 'precision';
  // a block none of whose tiles has a picture is set in type (type.css)
  const type = p.pics?.some(Boolean) ? '' : ' bk-type';
  return `<section class="sec blk blk-${id} bk-c-${how}${type}" id="s${p.n}">\n`
    + `<div class="wrap">\n${BLOCKS[id].html(data, p)}\n</div>\n</section>`;
}

const css = (name) => fs.readFileSync(new URL(`${name}.css`,
  import.meta.url), 'utf8');

/** The corner and rule of this client's blocks, from its own colours, so
 * two clients' pages are not cut to one shape. */
export function cutOf(theme) {
  const n = crypto.createHash('sha256')
    .update(`${theme.accent}${theme.bg}`.toLowerCase()).digest()[0] % 3;
  return ['4px', '18px', '30px'][n];
}

const TYPE = ':is(h1,h2,h3,.bk-num,.bk-name,.bk-opt label)'
  + '{font-family:var(--mf-display);letter-spacing:0}\n'
  + 'html[lang=en] :is(h1,h2,.bk-num){letter-spacing:-.015em}';

/** The stylesheet of the blocks a page places; '' when it places none.
 * The composition of the direction comes after each block's own rules. */
export function blockCss(ids, theme, footer, direction = 'precision') {
  const used = [...new Set(ids)].filter((id) => BLOCKS[id]);
  if (footer === 'index') used.push('footer');
  const type = direction === 'precision' ? [] : [':root{--mf-display:'
    + 'MfDisplay,MfDisplayAr,Inter,IBM Plex Sans Arabic,sans-serif}', TYPE];
  if (!used.length) return type.join('\n');
  const comp = used.map((id) => new URL(`${direction}/${id}.css`,
    import.meta.url)).filter((f) => fs.existsSync(f))
    .map((f) => fs.readFileSync(f, 'utf8'));
  const b = used.some((id) => OWN_B.has(id)) ? [css('common-b')] : [];
  return [`:root{--bk-r:${cutOf(theme)};--accent-text:${theme.accentText}}`,
    css('common'), ...b, ...used.map(css), ...type, ...comp, css('type'),
    css('tablet')].join('\n');
}

/** The rules a page plan is told, one line per block it may use. */
export const blockGuide = (ids) => [...new Set(ids)].filter((id) => BLOCKS[id])
  .map((id) => `- ${id}: use when ${BLOCKS[id].when}; not when ${
    BLOCKS[id].not}.`).join('\n');

/** What the copy writer is told: the list and "###" shapes a section may
 * take, so a real order's words can fill a block. */
export const BLOCK_SHAPES = 'A section may hold, under its paragraph, one '
  + 'of these shapes when the facts given truly have it (else prose only; '
  + 'never invent an item to fill one; the Arabic keeps the same shape, '
  + 'item for item):\n' + [...new Set(Object.values(BLOCKS)
  .filter((b) => !/the order/.test(b.copy))
  .map((b) => `- ${b.copy.replace(/^"## " heading, (optional )?paragraphs, /,
    '')};`))].join('\n');

/** The block a section of a page composed in code is set in: decided by
 * the shape of its English list, so both languages take the same one.
 * Null for prose, which keeps the page's own composition. */
export const autoBlock = (nodes) => ['switch', 'compare', 'figures',
  'timeline', 'bento'].find((id) => blockFits(id, nodes, {})) ?? null;
