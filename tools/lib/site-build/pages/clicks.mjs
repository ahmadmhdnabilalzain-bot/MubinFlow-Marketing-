// Which clicks a page reports: the signed measurement plan's "_clicked"
// event of the product whose app the button opens. Nothing is named
// here; no plan, no count.
import { CLIENT_APP } from '../../site-cta.mjs';

const slug = (name) => String(name).split(' - ').at(-1).toLowerCase()
  .replace(/[^a-z0-9]+/g, '_');

export function clickEvent(page, ctx, destination) {
  if (destination !== CLIENT_APP) return null;
  const want = `${slug(page.name)}_`;
  return (ctx.events ?? []).map((e) => e.event)
    .find((e) => e.startsWith(want) && e.endsWith('_clicked')) ?? null;
}

/** A home button's event: its group's product, not the home page's. */
export const homeCount = (group, ctx) =>
  clickEvent({ name: group.product.en }, ctx, group.to);
