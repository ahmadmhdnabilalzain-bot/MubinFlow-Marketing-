// The pages this folder composes in code, so no seat designs them. The
// renderer asks here first; a page no composer knows is left to it.
import fs from 'node:fs';
import { aboutBody, aboutFaults } from './about.mjs';
import { contactBody, contactFaults } from './contact.mjs';
import { kindOf } from './kind.mjs';
import { legalPageBody } from './legal-page.mjs';
import { productFaults } from './product-facts.mjs';
import { productBody } from './product.mjs';
import { esc } from '../html.mjs';
import { said } from '../ui-words.mjs';
import { wordFaults } from './words.mjs';

const css = (name) => fs.readFileSync(new URL(name, import.meta.url),
  'utf8');

/** The home page's scroll motion, taken from its own stylesheet so there
 * is one motion and no copy of it. */
export function homeMotion() {
  const found = /@keyframes forward\s*\{[\s\S]*?\}\s*\}/
    .exec(css('../scenes.css'));
  if (!found) throw new Error('scenes.css holds no "forward" motion');
  return found[0];
}

const KINDS = {
  product: { body: productBody, faults: productFaults,
    css: () => [css('frame.css'), css('product.css'), css('window.css'),
      homeMotion()] },
  contact: { body: contactBody,
    faults: (p, ctx) => [...wordFaults(p, ctx.facts),
      ...contactFaults(p, ctx)],
    css: () => [css('frame.css'), css('plain.css'), css('contact.css')] },
  about: { body: aboutBody,
    faults: (p, ctx) => [...wordFaults(p, ctx.facts), ...aboutFaults(p)],
    css: () => [css('frame.css'), css('plain.css'), css('product.css'),
      css('about.css')] },
  legal: { body: legalPageBody, faults: () => [],
    css: () => [css('frame.css'), css('legal-page.css')] },
};

/** The questions of a product page under a heading of their own, where
 * the interface words have one in the page's language. */
export function headedFaq(body, words, lang) {
  const title = said(words, lang, 'faq');
  return title ? body.replace('<section class="pp-faq">\n',
    (open) => `${open}<h2>${esc(title)}</h2>\n`) : body;
}

/** { body, css } of a composed page, or null. `linkOf(destination)`. */
export function composed(page, lang, ctx, linkOf) {
  const kind = KINDS[kindOf(page, ctx)];
  if (!kind) return null;
  const body = kind.body(page, lang, ctx, linkOf);
  return { body: headedFaq(body, ctx.words, lang),
    css: kind.css().join('\n') };
}

export const isComposed = (page, ctx) => Boolean(kindOf(page, ctx));

/** Why a composed page cannot be built. */
export const composedFaults = (pages, ctx, languages) => pages
  .flatMap((p) => KINDS[kindOf(p, ctx)]?.faults(p, ctx, languages) ?? []);
