// The pages this folder composes in code, so no seat designs them. The
// renderer asks here first; a page no composer knows is left to it.
import fs from 'node:fs';
import { productFaults, productOf } from './product-facts.mjs';
import { productBody } from './product.mjs';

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

/** { body, css } of a composed page, or null. `linkOf(destination)`. */
export function composed(page, lang, ctx, linkOf) {
  if (!productOf(page, ctx)) return null;
  return { body: productBody(page, lang, ctx, linkOf),
    css: [css('product.css'), css('window.css'), homeMotion()].join('\n') };
}

export const isComposed = (page, ctx) => Boolean(productOf(page, ctx));

/** Why a composed page cannot be built. */
export const composedFaults = (pages, ctx, languages) => pages
  .flatMap((p) => productFaults(p, ctx, languages));
