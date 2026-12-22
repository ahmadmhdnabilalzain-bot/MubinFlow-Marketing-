// The fixed measuring choices of a website with one contact form
// (W-SITE-DOCS), from the measurement pack's rules. Nothing is collected
// beyond what the form sends and an unnamed count on the site's server.
import { GIVEN } from './host-settings.mjs';

const DAY = 86_400_000;

export const SUBMIT_EVENT = 'contact_request_sent';
export const startEvent = (p) => `${p.short.toLowerCase()
  .replace(/[^a-z0-9]+/g, '_')}_start_clicked`;
export const appProducts = (f) => (f.products ?? [])
  .filter((p) => p.kind === 'app');
export const formProducts = (f) => (f.products ?? [])
  .filter((p) => p.kind !== 'app');
export const eventNames = (f) => [SUBMIT_EVENT,
  ...appProducts(f).map(startEvent)];

export const DECISIONS = [
  { decision: 'Which product draws contact requests', owner: 'client',
    cadence: 'monthly' },
  { decision: 'Whether contact requests are arriving at all', owner:
    'marketing-analyst', cadence: 'weekly' },
  { decision: 'Which language contact requests are sent in', owner:
    'marketing-analyst', cadence: 'monthly' }];

export const NOT_MEASURED = 'Not measured: which page a request came from '
  + 'and where visitors leave the form. Nothing is recorded beyond what '
  + 'the form sends and the page language.';

export const RECONCILE = 'Checked weekly against the inbox; the inbox '
  + 'number wins and any difference is looked into. Tests marked TEST, spam '
  + 'and a request sent twice are left out before counting.';

export const NOT_TAGGED = (what) => `Which ${what} sent them? Not answered: `
  + 'no link tag is kept with a request or in the browser.';

const SOURCES = ['google', 'facebook', 'instagram', 'linkedin', 'youtube',
  'tiktok', 'whatsapp', 'newsletter', 'qr', 'gbp', 'partner-<name>'];

export function utmRules(f) {
  const paid = /\b(ads?|advert\w*|paid)\b/i
    .test((f.deliverables ?? []).join(' '));
  return { allowedValues: [
    { parameter: 'utm_source', values: SOURCES },
    { parameter: 'utm_medium', values: ['referral', 'social', 'email',
      ...(paid ? ['cpc'] : [])] },
    { parameter: 'utm_campaign', values:
      ['<brand>_uae_<objective>_<source>_<theme>_<yyyymm>'] }],
  caseRule: 'Lower case; letters, digits, hyphens; underscores part the '
    + 'campaign fields',
  linksCreatedBy: 'The team that shares the link',
  registerLocation: 'The order record' };
}

const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);
/** Two weeks from now, or the day before a launch date that is sooner. */
function due(launch) {
  const usual = dayOf(Date.now() + 14 * DAY);
  const said = /^\d{4}-\d{2}-\d{2}$/.test(launch ?? '')
    ? dayOf(Date.parse(launch) - DAY) : null;
  if (!said || said >= usual) return usual;
  return said > dayOf(Date.now()) ? said : dayOf(Date.now());
}

/** The site's languages, the client's first one first. */
export function languagesOf(said) {
  const l = String(said ?? '');
  if (/arabic only/i.test(l)) return 'Arabic';
  if (/english only/i.test(l)) return 'English';
  return /^\s*arabic/i.test(l) ? 'Arabic and English' : 'English and Arabic';
}
const taskFor = (day) => (what, howVerified, owner = 'web-developer',
  verifiedBy = 'marketing-analyst') => ({ task: what, owner, due: day,
  verifiedBy, howVerified });

export function buildList(f) {
  const task = taskFor(due(f.launch));
  return [
  task('Build the count on the site\'s own server: no cookie, nothing '
    + 'stored in the browser, no identifier',
  'The browser shows no cookie and no stored item'),
  ...eventNames(f).map((event) => task(`Set ${event} in `
    + `${languagesOf(f.language)} `
    + 'on staging; it passes before launch',
  'One test in each language is counted once')),
  task('Match the count with the inbox each week',
    'The two numbers and any difference are noted', 'marketing-analyst',
    'account-manager')];
}

const source = (name, method, refresh, lag, owner, accountId) => ({
  source: name, accountId: { notKnown: accountId }, route: 'export', method,
  refresh, lag: { value: lag, unit: 'days' }, owner });

const inboxAt = (host) => (host?.inbox
  ? `Not listed here: the address is ${GIVEN} (${host.inbox.setting}).`
  : 'Not known: the address is set in the order account.');

export const dataSources = (host) => ({ sources: [
  source('Contact requests inbox', 'Email of each request', 'On arrival', 0,
    'client', inboxAt(host)),
  source('Count on the site\'s own server', 'A number per event per day',
    'Daily', 1, 'web-developer',
    'Not known: the web developer names the counting setting at build.')],
joinKeys: ['product', 'language'], currency: 'AED',
timeZone: 'Gulf Standard Time' });

export const handOffOf = (host) => [
  { to: 'web-developer', next: 'Build the count and the events of the build '
    + 'list on staging, in English and Arabic.' },
  { to: 'account-manager', next: host?.inbox
    ? 'Agree the weekly check of requests with the client.'
    : 'Ask the client for the inbox address and the weekly check of '
      + 'requests.' }];
