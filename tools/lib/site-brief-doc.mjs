// website-brief, built from the signed brief, its amendments and the
// picked concept (W-SITE-DOCS). Code writes it; a writer seat restates
// only what does not fit whole. A figure no signed document states reads
// "not given" with its reason: none is filled in.
import { envelopeOf, openItem, today } from './site-doc-frame.mjs';
import { pageRows } from './site-rows.mjs';
import { sized } from './site-sentences.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const notGiven = (what) => ({ notGiven:
  `Not given: no signed document states ${what}.` });
/** A revenue event the contact-request goal already counts. */
export const BY_FORM = /request|enquir|inquir|contact|form|demo|lead/i;
const unknown = { notKnown: 'Not known: no earlier figure is held.' };

async function goalsOf(f, ctx) {
  const lead = { goal: await sized(ctx, f, { field: 'goal', max: 300,
    must: [f.lead ? `Contact requests: ${f.lead}`
      : 'Every confirmed page live in English and Arabic.'] }),
  measure: f.metric || 'Confirmed pages live in both languages',
  target: typeof f.targetValue === 'number'
    ? { value: f.targetValue, unit: 'count' } : notGiven('a target'),
  baseline: unknown, primary: true };
  const others = list(f.drivers).filter((d) => !BY_FORM.test(d))
    .slice(0, 2).map((d) => ({ goal: `${d}.`, measure: 'Counted on its '
      + 'own; never counted as a contact request',
    target: notGiven('a target'), baseline: unknown, primary: false }));
  return [lead, ...others];
}

const DATE_GIVEN = new RegExp('^(?:(?:the )?launch(?: date)?(?: is)?'
  + '(?: on)?:?\\s*)?(\\d{4}-\\d\\d-\\d\\d)\\.?$', 'i');

/** A launch date only when the client gave it as the date; any other
 * wording ("not before ...") is kept as words. */
function launchOf(f) {
  const said = String(f.launch ?? '').trim();
  const date = DATE_GIVEN.exec(said)?.[1];
  if (date) return date;
  if (!said) return notGiven('a launch date');
  return { notGiven: `Not given as a date; the client wrote: ${said}` };
}

async function audiencesOf(f, ctx) {
  const device = 'Phone and desktop';
  const [first, ...rest] = String(f.offerWords || f.sector)
    .split(/(?<=\.)\s+/);
  const main = { who: await sized(ctx, f, { field: 'who', max: 200,
    must: [f.audience || 'Not stated in the signed brief.'] }),
  need: await sized(ctx, f, { field: 'need', max: 300, must: [first],
    may: rest }), device };
  return f.second ? [main, { who: await sized(ctx, f, { field: 'who-2',
    max: 200, must: [f.second] }),
  need: 'See what the screens show, with demo data.', device }] : [main];
}

const limitsOf = async (f, ctx) => {
  // each footer line stands alone: only so is the maker line exempt
  const footer = f.footer?.lines?.length
    ? `\nFooter on every page, exactly:\n${f.footer.lines.join('\n')}\n${
      f.footer.note}` : '';
  const out = [];
  for (const [n, ban] of list(f.bans ?? f.forbidden).entries()) {
    out.push(await sized(ctx, f, { field: `ban-${n}`, max: 200,
      must: [ban] }));
  }
  return { budget: notGiven('a website budget'),
    deliveryWeeks: notGiven('a delivery time'),
    tech: await sized(ctx, f, { field: 'tech', max: 600,
      must: [`Forms: ${f.tools}${footer}`.trim()] }),
    outOfScope: out.filter((x) => !/headline|verbatim|as written/i
      .test(x)) };
};

const due = (item, owner = 'client') => ({ ...openItem(item, owner),
  due: today() });

/** What still waits for the client, when a signed brief was read. */
const openOf = (f) => (!f.versions?.['client-brief'] ? [] : [
  due('Default language English is our assumption: please confirm.'),
  ...(list(f.products).some((p) => p.kind === 'app')
    ? [due('The client app address is not yet given.')] : []),
  due('The inbox address for contact requests is not yet given.'),
  ...(f.approver ? [due('Who approves the final preview, and in how '
    + 'many working days?')] : []),
  due('No marketing strategy is signed: this brief is built without one.',
    'account-manager')]);

const handOff = () => [
  { to: 'creative-director', next: 'Design from these pages, actions and '
    + 'screens.' },
  { to: 'web-developer', next: 'Build the pages, the form and the footer '
    + 'as listed.' }].map((row) => ({ ...row, by: today() }));

const personOf = (f) => (f.approver
  ? { name: 'Not known', role: f.approver.slice(0, 120) }
  : { name: 'The client\'s own team', role: 'Approves on the order page' });

export async function websiteBrief(order, f, ctx) {
  const person = personOf(f);
  const body = { goals: await goalsOf(f, ctx),
    pages: await pageRows(f, ctx),
    audienceAndProof: { audiences: await audiencesOf(f, ctx),
      proof: list(f.proof) },
    languages: { languages: ['English', 'Modern Standard Arabic'],
      bothOn: 'Every page is published in English and in Arabic, right '
        + 'to left. English as the default is our assumption, to be '
        + 'confirmed.', defaultLanguage: 'English' },
    limits: await limitsOf(f, ctx),
    launchAndApproval: { launchDate: launchOf(f), approver: person,
      delegate: person } };
  const envelope = envelopeOf('website-brief', order, openOf(f),
    f.versions);
  return { document: { envelope: { ...envelope, handOff: handOff() },
    body } };
}
