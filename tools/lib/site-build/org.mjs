// The Organization data of a built site, from what the order holds and
// no other (LEDGER 4tc, 4lc). A company that owns the brand is filed in
// the client's profile as facts keyed `org.*`: it is then the one
// Organization, and the site's name is its brand. Filling those facts
// needs no code; a fact that is not filed is not written.
import { dossierOfOrder } from '../client-dossier.mjs';
import { urlOf } from './inputs.mjs';

/** { key: words } of the live `org.*` facts of the order's profile. */
export function orgFacts(order) {
  if (!order?.profile?.file) return {};
  return Object.fromEntries(dossierOfOrder(order).facts
    .filter((f) => f.key?.startsWith('org.') && !f.removedAt
      && !f.replacedBy)
    .map((f) => [f.key.slice(4), f.say]));
}

const some = (k, v) => (v ? { [k]: v } : {});

/** The owner company's node, from its filed facts. */
function company(f) {
  const base = String(f.url).replace(/\/?$/, '/');
  const founder = f.founder && { '@type': 'Person', '@id': `${base}#founder`,
    name: f.founder, ...some('alternateName', f['founder-ar']),
    ...some('jobTitle', f['founder-title']),
    ...some('sameAs', f['founder-page'] && [f['founder-page']]) };
  return { '@id': `${base}#organization`, name: f.name, legalName: f.name,
    url: base, ...some('logo', f.logo), ...some('founder', founder),
    ...some('foundingDate', f['founding-date']),
    ...some('identifier', f.licence && { '@type': 'PropertyValue',
      name: 'DET Dubai Trader Licence', value: f.licence }),
    ...some('address', f.locality && { '@type': 'PostalAddress',
      addressLocality: f.locality, addressCountry: 'AE' }),
    ...some('sameAs', f['same-as']?.split(/\s+/)) };
}

function contactOf(ctx) {
  const at = ctx.formKey && ctx.pages.find((p) => p.key === ctx.formKey);
  return at ? { contactPoint: { '@type': 'ContactPoint',
    contactType: 'customer service', availableLanguage: ctx.languages,
    url: `${ctx.origin}${urlOf(at.files[ctx.languages[0]])}` } } : {};
}

export function orgOf(ctx) {
  const f = ctx.org ?? {};
  const icon = ctx.icon ? '/icon-512.png' : undefined;
  // the accounts are the owner company's when one is filed, never the
  // brand's own as well
  if (f.name && f.url) return { ...company(f), areaServed: 'AE',
    ...some('brandLogo', icon), ...contactOf(ctx) };
  const accounts = (ctx.social ?? []).map((s) => s.url).filter(Boolean);
  return { name: ctx.brand, areaServed: 'AE',
    ...some('legalName', ctx.legalName), ...some('logo', icon),
    ...some('sameAs', accounts.length ? accounts : undefined),
    ...contactOf(ctx) };
}
