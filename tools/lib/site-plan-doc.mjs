// measurement-plan, built by code (W-SITE-DOCS). No model call: every
// field is a fact of the signed documents, a fixed measuring choice of
// a website with one contact form, or an honest "not known". No target
// and no baseline is invented; the one baseline is a counted fact.
import { envelopeOf, fit, openItem, today } from './site-doc-frame.mjs';

const unknown = (what) => ({ askedOf: 'client',
  notKnown: `Not known: ${what}` });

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

const kpiMap = (f) => [{ kpi: fit(f.metric || 'Contact requests sent', 160),
  kind: 'outcome', eventsOrSource: [SUBMIT.event], dataSource:
  'The contact requests in the team inbox', target:
  unknown('no target given; none is promised.'), basis:
  { kind: 'client-goal', note: fit(f.lead || f.action, 200) } }];

const sources = () => ({ sources: [{ source: 'Contact requests inbox',
  accountId: unknown('the address is set in the order account.'),
  route: 'export', method: 'Email of each request', refresh: 'On arrival',
  lag: { value: 0, unit: 'days' }, owner: 'client' }],
joinKeys: ['product', 'language'], currency: 'AED',
timeZone: 'Gulf Standard Time' });

export function measurementPlan(order, f) {
  const body = { baselineAudit: baselineAudit(f), decisions: DECISIONS,
    kpiMap: kpiMap(f), growthTargets: { tier: 'standard', rows: [],
      noBasisYet: [] },
    events: { expected: 'Visits to pages and contact requests sent by '
      + 'the form.', list: [SUBMIT], offline: { captureRoute:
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
    consentPrivacy: { banner: 'No marketing cookie is set by the site '
      + 'without the visitor\'s choice.', modellingExpected: false,
    retentionMonths: 12, personalDataRule: 'No personal data is put in '
      + 'events or links.', contentReview: { notApplicable:
      'No regulated content in this order.' } },
    reportingRhythm: { weeklyReportDay: 'monday', monthlyReportDay: 3,
      alerts: ['No contact request has arrived in the reporting week'],
      recipients: ['marketing-analyst', 'account-manager'] },
    buildList: [{ task: 'Set the contact form event and test it',
      owner: 'web-developer', due: today(), verifiedBy:
      'marketing-analyst', howVerified: 'A test request arrives' }] };
  const open = ['Value of a contact request is not stated: 0.00 means '
    + 'no value is given to it.', 'Data is kept 12 months unless you '
    + 'say otherwise (a proposed setting).',
  'The inbox address for requests is set in the order account.'];
  return { document: { envelope: envelopeOf('measurement-plan', order,
    open.map((o) => openItem(o))), body } };
}
