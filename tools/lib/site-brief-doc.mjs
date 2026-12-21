// website-brief, built by code from the signed brief, its amendments and
// the picked concept (W-SITE-DOCS). No model call. A figure no signed
// document states reads "not given" with its reason: none is filled in
// and the client is not asked for it.
import { envelopeOf, fit, openItem } from './site-doc-frame.mjs';
import { missingLegal } from './site-legal.mjs';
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
action: actionOf(name),
priority: missingLegal(f, name) ? 'later' : 'must' }));

const notGiven = (what) => ({ notGiven:
  `Not given: no signed document states ${what}.` });

const goalsOf = (f) => [{ goal: fit(f.lead ? `Contact requests: ${f.lead}`
  : 'Every confirmed page live in English and Arabic', 300),
measure: fit(f.metric || 'Confirmed pages live in both languages', 200),
target: typeof f.targetValue === 'number'
  ? { value: f.targetValue, unit: 'count' } : notGiven('a target'),
baseline: { notKnown: 'Not known: no earlier figure is held.' },
primary: true }];

const DATE_GIVEN = new RegExp('^(?:(?:the )?launch(?: date)?(?: is)?'
  + '(?: on)?:?\\s*)?(\\d{4}-\\d\\d-\\d\\d)\\.?$', 'i');

/** A launch date only when the client gave it as the date; any other
 * wording ("not before ...") is kept as words. */
function launchOf(f) {
  const said = String(f.launch ?? '').trim();
  const date = DATE_GIVEN.exec(said)?.[1];
  if (date) return date;
  if (!said) return notGiven('a launch date');
  return { notGiven: `Not given as a date; the client wrote: ${said}`
    .slice(0, 300) };
}

export function websiteBrief(order, f) {
  const cuts = [];
  const person = { name: 'The client\'s own team',
    role: 'Approves on the order page' };
  const body = { goals: goalsOf(f), pages: pageRows(f, cuts),
    audienceAndProof: { audiences: [{ who: fit(f.audience
      || 'Not stated in the signed brief: the client says who', 200,
    cuts, 'audience'),
    need: fit(f.offerWords || f.sector, 300),
    device: 'Phone and desktop' }], proof: [] },
    languages: { languages: ['English', 'Modern Standard Arabic'],
      bothOn: 'Every page is published in English and in Arabic, right '
        + 'to left.', defaultLanguage: 'English' },
    limits: { budget: notGiven('a website budget'),
      deliveryWeeks: notGiven('a delivery time'),
      tech: fit(`Forms: ${f.tools} Screens per page are listed on each `
        + 'page row.', 600, cuts, 'limits.tech'),
      outOfScope: f.forbidden.map((x) => fit(x, 200, cuts, 'outOfScope'))
        .filter((x) => !/headline|verbatim|as written|unaltered/i.test(x)) },
    launchAndApproval: { launchDate: launchOf(f), approver: person,
      delegate: person } };
  return { document: { envelope: envelopeOf('website-brief', order,
    cuts.map((n) => openItem(n))), body } };
}
