// The story's stylesheets, for the pages that tell one.
import fs from 'node:fs';

const read = (name) => fs.readFileSync(new URL(name, import.meta.url),
  'utf8');

/** Whether the home page is told by the products' own stories. */
export const toldHome = (ctx) => Boolean(ctx.first?.groups.some((g) => ctx
  .stories?.[g.product.en]?.cover));

const productTold = (page, ctx) => Object.keys(ctx.stories ?? {})
  .some((name) => name.toLowerCase().endsWith(` - ${
    String(page.name).toLowerCase()}`));

/** The styles a page needs for its story; '' for none. */
export function storyCss(page, ctx) {
  if (page.key === 'home') {
    return toldHome(ctx) ? [read('story.css'), read('story-parts.css')]
      .join('\n') : '';
  }
  if (page.key === 'about') return toldHome(ctx) ? read('story-about.css') : '';
  return productTold(page, ctx) ? [read('story.css'), read(
    'story-parts.css'), read('story-product.css')].join('\n') : '';
}
