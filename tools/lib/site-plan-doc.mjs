// measurement-plan, built by code (W-SITE-DOCS). No model call: every
// field is a fact of the signed documents, a fixed measuring choice of
// a website with one contact form, or an honest "not known". No target
// and no baseline is invented.
import { envelopeOf, openItem, today } from './site-doc-frame.mjs';
import { sized } from './site-sentences.mjs';
import { consentOf, dataRule, privacyOf } from './site-privacy.mjs';
import {
  DECISIONS, handOffOf, NOT_MEASURED, NOT_TAGGED, RECONCILE, SUBMIT_EVENT,
  appProducts, buildList, dataSources, formProducts, startEvent, utmRules,
} from './site-plan-rules.mjs';

const unknown = (what) => ({ notKnown: `Not known: ${what}` });

const SUBMIT = { event: SUBMIT_EVENT, trigger:
  'The contact form is sent and accepted', parameters: ['product',
  'language'], keyEvent: true, valueAed: '0.00', builder:
  'web-developer', test: 'Send a test request and see it arrive' };

const startRow = (p) => ({ ...SUBMIT, event: startEvent(p), trigger:
  `${p.label} is pressed for ${p.name}, opening the client app`,
parameters: ['language'], test: 'Press it and see the app open' });

/** The signed brief's own baseline rows, known or not. */
function baselineRows(f) {
  const rows = f.baseline?.length ? f.baseline : [{ number:
    'Contact requests per month' }];
  const day = today();
  return rows.map((r) => ({ figure: String(r.number).slice(0, 160),
    source: 'signed client brief', window: { from: day, to: day },
    value: typeof r.value?.value === 'number'
      ? { value: r.value.value, unit: r.value.unit }
      : unknown('taken after access to the inbox or analytics.') }));
}

function baselineAudit(f) {
  const baseline = baselineRows(f);
  return { baseline, measurableToday: baseline.map((r) => (r.value.notKnown
    ? `Nothing yet: "${r.figure}" is not known before access.`.slice(0, 200)
    : `${r.figure}, as the signed client brief states it.`.slice(0, 200))),
  faults: [{ fault: 'No request count is held before this site.',
    severity: 'biases-decisions' },
  { fault: NOT_MEASURED, severity: 'biases-decisions' }],
  reporting: { currency: 'AED', timeZone: 'Gulf Standard Time',
    weekStart: 'monday' } };
}

const owned = (where) => `${where} Owner: marketing-analyst; read weekly.`;

function kpiRows(f) {
  const goal = (note) => ({ kind: 'client-goal', note });
  const target = unknown('no target given; none is promised.');
  return [{ kpi: f.metric || 'Contact requests sent',
    kind: 'outcome', eventsOrSource: [SUBMIT_EVENT], target,
    dataSource: owned('Request emails in the team inbox.'),
    basis: goal(f.lead || f.action) },
  ...appProducts(f).map((p) => ({ kpi:
    `${p.label} clicks into the client app (${p.name})`.slice(0, 160),
  kind: 'outcome', eventsOrSource: [startEvent(p)], target,
  dataSource: owned('Count on the site\'s own server.'),
  basis: goal('Clicks, not app sign-ins; never counted as a contact '
    + 'request.') }))];
}

/** Pages and products measured, as the signed brief names them. */
function covered(f) {
  const names = (rows) => rows.map((p) => p.name).join(', ');
  const form = formProducts(f);
  const app = appProducts(f);
  return `Visits to these pages are not counted: ${f.pages.join(', ')}. `
    + 'Contact requests sent by the form'
    + (form.length ? `, by product: ${names(form)}.` : '.')
    + (app.length ? ` Clicks that open the client app: ${names(app)}.` : '');
}

const consentPrivacy = (f) => ({ ...consentOf(f.legal),
  modellingExpected: false, personalDataRule: dataRule(f.legal),
  contentReview: { notApplicable: 'No regulated content in this order.' } });

const events = (f) => ({ expected: covered(f),
list: [{ ...SUBMIT }, ...appProducts(f).map(startRow)],
offline: { captureRoute:
  'None: the order holds no offline enquiry capture.', undercount: 0 } });

function launchItem(launch) {
  const said = String(launch ?? '').trim();
  if (!said || /no fixed|not (?:fixed|set|known|decided)/i.test(said)) {
    return 'No launch date is fixed: build dates are working dates and move '
      + 'with staging.';
  }
  return `Launch as the client stated it: "${said.slice(0, 120)}". The `
    + 'build list is worked back from it.';
}

function openOf(f) {
  return [['This plan rests on the signed client brief only; it is revised '
    + 'after a marketing strategy is approved.', 'marketing-analyst'],
  ['Value of a contact request is not stated: 0.00 means no value is given '
    + 'to it.'],
  ...(privacyOf(f.legal).months ? [] : [['How long data is kept is not '
    + 'known: 12 months is a proposed setting until your Privacy text states '
    + 'it.']]),
  ...(appProducts(f).length && !f.host?.app ? [['The client app address is '
    + 'not known: the client confirms it before the start buttons can open '
    + 'it.']] : []),
  ...(f.legal?.privacy?.en ? [] : [['No Privacy text is filed: the data '
    + 'rule in this plan is a proposal.']]),
  [launchItem(f.launch), 'web-developer'],
  ...(f.host?.inbox ? []
    : [['The inbox address for requests is set in the order account.']])]
    .map(([item, owner]) => openItem(item, owner));
}

/** The part of the plan that needs no writer; its two sized lines are
 * added by `measurementPlan`. */
export const planBody = (f) => ({ baselineAudit: baselineAudit(f),
    decisions: DECISIONS.map((d) => ({ ...d })),
    kpiMap: kpiRows(f),
    growthTargets: { tier: 'standard', rows: [], noBasisYet: [] },
    events: events(f), utmRules: utmRules(f),
    dataSources: dataSources(f.host),
    attributionStance: { outcomeQuestion: 'How many contact requests?',
      channelQuestion: NOT_TAGGED('source'),
      campaignQuestion: NOT_TAGGED('link'), tolerances: RECONCILE },
    consentPrivacy: consentPrivacy(f),
    reportingRhythm: { weeklyReportDay: 'monday', monthlyReportDay: 3,
      alerts: ['No contact request has arrived in the reporting week'],
      recipients: ['marketing-analyst', 'account-manager'] },
    buildList: buildList(f) });

export async function measurementPlan(order, f, ctx) {
  const body = planBody(f);
  const at = (field, text, max) => sized(ctx, f, { field, max,
    must: [text] });
  body.kpiMap[0].kpi = await at('kpi', body.kpiMap[0].kpi, 160);
  body.kpiMap[0].basis.note = await at('kpi-note',
    body.kpiMap[0].basis.note, 200);
  body.events.expected = await at('expected', body.events.expected, 800);
  const envelope = envelopeOf('measurement-plan', order, openOf(f),
    f.versions);
  const handOff = handOffOf(f.host);
  return { document: { envelope: { ...envelope, handOff }, body } };
}
