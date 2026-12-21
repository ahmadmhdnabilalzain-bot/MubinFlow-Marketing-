// website-brief, built by code from the signed brief, its amendments and
// the picked concept (W-SITE-DOCS). No model call. Whatever the schema
// asks for that the client never signed is an open item on the document;
// the client approves it on their page. No approval is carried over.
import { envelopeOf, fit, openItem, today } from './site-doc-frame.mjs';
import { slugOf } from './site-facts.mjs';

const purposeOf = (name, f) => (name.toLowerCase() === 'home'
  ? 'Say what the business offers and lead to the main action.'
  : `The ${name} page, as confirmed in the signed brief.`);

const actionOf = (name) => (/^contact/i.test(name)
  ? 'Send the contact form' : /^(privacy|terms)/i.test(name)
    ? 'Read the text' : 'Open the contact form');

/** The screens of a page: the picked concept's layout for home. */
export const screensOf = (name, f) => (name.toLowerCase() === 'home'
  ? f.concept.layout : [`${name}: heading and text`, 'Contact action']);

const pageRows = (f, cuts) => f.pages.map((name) => ({ name:
  fit(name, 80, cuts, 'pages.name'),
purpose: fit(`${purposeOf(name, f)} Address ${slugOf(name)}. Screens: `
  + `${screensOf(name, f).join('; ')}.`, 300, cuts, `pages.${name}`),
action: actionOf(name), priority: 'must' }));

const goalsOf = (f) => [{ goal: fit(f.lead ? `Contact requests: ${f.lead}`
  : 'Every confirmed page live in English and Arabic', 300),
measure: fit(f.metric || 'Confirmed pages live in both languages', 200),
target: { value: f.pages.length, unit: 'count' }, baseline: {
  notKnown: 'Not known: no earlier figure is held; ask the client.' },
primary: true }];

const paidAed = (order) => (order.payments ?? [])
  .find((p) => typeof p.amount === 'string')?.amount;

/** What the schema asks for that no signed document states. */
function unsigned(order, f) {
  const out = [`The target ${f.pages.length} is the count of confirmed `
    + 'pages, not a figure you gave.'];
  if (!paidAed(order)) out.push('No budget is stated (shown as 0.00).');
  if (!/\d{4}-\d\d-\d\d/.test(f.launch)) {
    out.push('No launch date is fixed: launch follows your approval.');
  }
  out.push('No delivery time is promised (shown as 1 week, the least).');
  return out;
}

export function websiteBrief(order, f) {
  const cuts = [];
  const notSigned = unsigned(order, f);
  const person = { name: 'The client\'s own team',
    role: 'Approves on the order page' };
  const body = { goals: goalsOf(f), pages: pageRows(f, cuts),
    audienceAndProof: { audiences: [{ who: fit(f.offer?.buyers
      ?? 'Not stated in the signed brief: the client says who', 200),
    need: fit(f.offerWords || f.sector, 300),
    device: 'Phone and desktop' }], proof: [] },
    languages: { languages: ['English', 'Modern Standard Arabic'],
      bothOn: 'Every page is published in English and in Arabic, right '
        + 'to left.', defaultLanguage: 'English' },
    limits: { budget: paidAed(order) ?? '0.00', deliveryWeeks: 1,
      tech: fit(`Forms: ${f.tools} Screens per page are listed on each `
        + 'page row.', 600, cuts, 'limits.tech'),
      outOfScope: f.forbidden.map((x) => fit(x, 200, cuts, 'outOfScope'))
        .filter((x) => !/headline|verbatim|as written|unaltered/i.test(x)) },
    launchAndApproval: { launchDate: today(), approver: person,
      delegate: person } };
  return { document: { envelope: envelopeOf('website-brief', order,
    [...notSigned, ...cuts].map((n) => openItem(n))), body } };
}
