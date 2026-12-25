// What the site's one server part needs, taken from the signed
// documents: the form, the events of the measurement plan and the values
// a count may hold. No address and no key: those are host settings.
import { kindOf } from './kind.mjs';
import { slug } from './slug.mjs';

export const PRIVACY_SUBJECT = 'privacy-request';

export function serverConfig(order, ctx) {
  if (!ctx.pages.some((p) => kindOf(p, ctx) === 'contact')) return null;
  const events = Object.fromEntries((ctx.events ?? [])
    .map((e) => [e.event, e.parameters]));
  const products = ctx.first.groups.map((g) => slug(g.product.en));
  return { form: { id: ctx.formKey, client: order.client,
    business: { en: ctx.brand, ar: ctx.brand }, languages: ctx.languages,
    action: `/api/forms/${ctx.formKey}`, phone: 'off',
    message: 'required', destination: 'inbox',
    consentText: ctx.contactForm.consent },
  events, values: { language: ctx.languages,
    product: [...products, PRIVACY_SUBJECT] } };
}

/** Beside the site, never inside what the host serves. */
export const serverFile = (out) => `${out}.server.json`;
