// measurement-plan, built by code (W-SITE-DOCS). No model call: every
// field is a fact of the signed documents, a fixed measuring choice of
// a website with one contact form, or an honest "not known". No target
// and no baseline is invented; the one baseline is a counted fact.
import { envelopeOf, openItem, today } from './site-doc-frame.mjs';
import { sized } from './site-sentences.mjs';
import { consentOf, privacyOf } from './site-privacy.mjs';

const unknown = (what) => ({ notKnown: `Not known: ${what}` });

const SUBMIT = { event: 'contact_request_sent', trigger:
  'The contact form is sent and accepted', parameters: ['product',
  'language'], keyEvent: true, valueAed: '0.00', builder:
  'web-developer', test: 'Send a test request and see it arrive' };

const DECISIONS = [
  { decision: 'Which product draws contact requests', owner: 'client',
    cadence: 'monthly' },
  { decision: 'Which page the requests come from', owner:
    'marketing-analyst', cadence: 'monthly' },
  { decision: 'Whether the form is losing visitors', owner:
    'web-developer', cadence: 'weekly' }];

const baselineAudit = (f) => ({ baseline: [{ figure:
  'Pages the signed brief confirms for the new site', source:
  'signed client brief', window: { from: today(), to: today() },
value: { value: f.pages.length, unit: 'count' } }],
measurableToday: ['Contact requests that reach the team inbox'],
faults: [{ fault: 'No request count is held before this site.',
  severity: 'biases-decisions' }],
reporting: { currency: 'AED', timeZone: 'Gulf Standard Time',
  weekStart: 'monday' } });

async function kpiMap(f, ctx) {
  const at = (field, text, max) => sized(ctx, f, { field, max,
    must: [text] });
  const rows = [{ kpi: await at('kpi', f.metric
    || 'Contact requests sent', 160), kind: 'outcome',
  eventsOrSource: [SUBMIT.event],
  dataSource: 'The contact requests in the team inbox',
  target: unknown('no target given; none is promised.'),
  basis: { kind: 'client-goal', note: await at('kpi-note',
    f.lead || f.action, 200) } }];
  return [...rows, ...appRows(f)];
}

/** A product started in the client app is counted on its own. */
const appRows = (f) => (f.products ?? []).filter((p) => p.kind === 'app')
  .map((p) => ({ kpi: `${p.label} clicks into the client app (${p.name})`,
    kind: 'outcome', eventsOrSource: [startEvent(p)],
    dataSource: 'The site\'s own event count',
    target: unknown('no target given; none is promised.'),
    basis: { kind: 'client-goal', note: 'Never counted as a contact '
      + 'request.' } }));

const startEvent = (p) => `${p.short.toLowerCase()
  .replace(/[^a-z0-9]+/g, '_')}_start_clicked`;

const startEvents = (f) => (f.products ?? []).filter((p) => p.kind === 'app')
  .map((p) => ({ ...SUBMIT, event: startEvent(p), trigger:
    `${p.label} is pressed for ${p.name}, opening the client app`,
  parameters: ['language'], test: 'Press it and see the app open' }));

/** Pages and products measured, as the signed brief names them. */
const covered = (f) => 'Visits to these pages: '
  + `${f.pages.join(', ')}. Contact requests sent by the form, by product`
  + ((f.products ?? []).length
    ? `: ${f.products.map((p) => p.name).join(', ')}.` : '.');

const sources = () => ({ sources: [{ source: 'Contact requests inbox',
  accountId: unknown('the address is set in the order account.'),
  route: 'export', method: 'Email of each request', refresh: 'On arrival',
  lag: { value: 0, unit: 'days' }, owner: 'client' }],
joinKeys: ['product', 'language'], currency: 'AED',
timeZone: 'Gulf Standard Time' });

export async function measurementPlan(order, f, ctx) {
  const body = { baselineAudit: baselineAudit(f), decisions: DECISIONS,
    kpiMap: await kpiMap(f, ctx), growthTargets: { tier: 'standard', rows: [],
      noBasisYet: [] },
    events: { expected: await sized(ctx, f, { field: 'expected',
      max: 400, must: [covered(f)] }),
    list: [SUBMIT, ...startEvents(f)],
    offline: { captureRoute:
      'None: the order holds no offline enquiry capture.',
    undercount: 0 } },
    utmRules: { allowedValues: [{ parameter: 'utm_medium', values:
      ['referral', 'social', 'email', 'cpc'] }], caseRule: 'lower case',
    linksCreatedBy: 'The team that shares the link', registerLocation:
      'The order record' },
    dataSources: sources(),
    attributionStance: { outcomeQuestion: 'How many contact requests?',
      channelQuestion: 'Which source sent them?', campaignQuestion:
      'Which link sent them?', tolerances: 'No model: counts as they '
        + 'arrive.' },
    consentPrivacy: { ...consentOf(f.legal), modellingExpected: false,
    personalDataRule: 'No personal data is put in '
      + 'events or links.', contentReview: { notApplicable:
      'No regulated content in this order.' } },
    reportingRhythm: { weeklyReportDay: 'monday', monthlyReportDay: 3,
      alerts: ['No contact request has arrived in the reporting week'],
      recipients: ['marketing-analyst', 'account-manager'] },
    buildList: [{ task: 'Set the contact form event and test it',
      owner: 'web-developer', due: today(), verifiedBy:
      'marketing-analyst', howVerified: 'A test request arrives' }] };
  const open = ['Value of a contact request is not stated: 0.00 means '
    + 'no value is given to it.', ...(privacyOf(f.legal).months ? []
    : ['How long data is kept is not known: 12 months is a proposed '
      + 'setting until your Privacy text states it.']),
  'The inbox address for requests is set in the order account.'];
  return { document: { envelope: envelopeOf('measurement-plan', order,
    open.map((o) => openItem(o)), f.versions), body } };
}
