// Which composer a page belongs to, read from the order: the brief's
// paths and groups, never a list of one client's pages.
import { productOf } from './product-facts.mjs';

export function kindOf(page, ctx) {
  if (page.legal) return 'legal';
  if (productOf(page, ctx)) return 'product';
  if (!ctx.first) return null;
  if (page.key === ctx.formKey) return 'contact';
  return page.key === 'about' ? 'about' : null;
}
