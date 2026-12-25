// The owner's five services and no other (LEDGER 5di): website; logo and
// identity; social media content; search; paid ads management. Nothing
// else may be sold, and no removed service, document or name may return
// in any tracked file.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '../..');

/** Each id of org/services.json and the service of the five it is part
 * of; "always" is the work every client's order runs. */
export const SERVICE_OF = {
  always: 'every order', website: 'website',
  'logo-identity': 'logo and identity', 'organic-social': 'social content',
  'search-optimisation': 'search', 'search-keywords': 'search',
  paid: 'paid ads', 'paid-social': 'paid ads', 'paid-search': 'paid ads' };
export const ROUTES = ['marketing', 'website', 'logo'];

/** Why the catalogue holds a sixth service or has lost one. */
export function catalogueProblems(catalogue) {
  const ids = (catalogue.services ?? []).map((s) => s.id);
  const routes = (catalogue.routes ?? []).map((r) => r.id);
  return [
    ...ids.filter((i) => !(i in SERVICE_OF)).map((i) => `sixth service ${i}`),
    ...Object.keys(SERVICE_OF).filter((i) => !ids.includes(i))
      .map((i) => `service ${i} is missing`),
    ...routes.filter((r) => !ROUTES.includes(r)).map((r) => `route ${r}`)];
}

const words = (...alternatives) => new RegExp(alternatives.join('|'), 'i');
/** A removed document by its id, quoted or in code ticks where the id is
 * also a plain English word. */
export const BANNED = [
  { name: 'email marketing', re: words('email-and-messaging', 'crm-email',
    'email[ -]marketing', 'email-campaign', 'klaviyo', 'connect-email',
    'email-build', 'connect-whatsapp') },
  { name: 'lifecycle messaging', re: words('assessment-lifecycle',
    'lifecycle-map', 'lifecycle-report') },
  { name: 'conversion service', re: words('assessment-conversion',
    'conversion service', 'experiment-plan', 'landing-page-spec',
    'experiment-stats') },
  { name: 'proposal, cost and account papers', re: words('proposal-draft',
    '["\'`]proposal["\'`]', 'cost-model', 'account-plan',
    'security-questionnaire', 'resource-confirmation', 'ops-review',
    'agency-scorecard', 'effectiveness-case') },
  { name: 'standalone services', re: words('standalone-service',
    'service-plan', 'service-update', 'all-in-one-plus-rework') },
  { name: 'out-of-home, value and mix models', re: words('out-of-home',
    '\\bclv\\b', 'mix-model') },
  { name: 'app marketing', re: words('app[ -]marketing',
    'app[ -]store optimi[sz]ation') },
];

/** Records of what was done, never edited to fit a later rule, and
 * experiments and built jobs that nothing imports. */
export const HISTORY = [
  ['LEDGER.md', 'the owner\'s decisions, as given'],
  ['HANDOVER.md', 'the lead\'s state of work'],
  ['docs/ledger', 'closed decisions'],
  ['docs/history/', 'chat history'],
  ['docs/verification/', 'filed runs and reviews'],
  ['docs/briefs/', 'briefs of finished work, and this one'],
  ['docs/research/', 'studies as read'],
  ['docs/benchmarks/', 'studies as read'],
  ['docs/assessment/', 'assessments as made'],
  ['org/acceptance/', 'acceptance records'],
  ['lab/', 'experiments'],
  ['jobs/', 'built jobs'],
];

/** Files that must name a removed thing to keep it out. */
export const GUARDS = new Set(['tools/lib/five-services.mjs',
  'tools/five-services.test.mjs', 'tools/lib/no-email-marketing.mjs',
  'tools/no-email-marketing.test.mjs',
  'tools/owner-noes-product.test.mjs']);

const scanned = (f) => !GUARDS.has(f)
  && !HISTORY.some(([p]) => f === p || f.startsWith(p));

/** What one file holds of the removed services: [{ file, name, hit }]. */
export function fileHits(file, text) {
  return BANNED.flatMap((b) => {
    const hit = b.re.exec(file) ?? b.re.exec(text);
    return hit ? [{ file, name: b.name, hit: hit[0] }] : [];
  });
}

const trackedFiles = (root) => execFileSync('git', ['ls-files', '-z'],
  { cwd: root, maxBuffer: 1 << 27 }).toString().split('\0').filter(Boolean);

/** Every hit in every tracked file that is not history or a guard. */
export function treeHits(root = ROOT) {
  return trackedFiles(root).filter(scanned).flatMap((f) => {
    const at = path.join(root, f);
    if (!fs.existsSync(at) || !fs.statSync(at).isFile()) return [];
    const buf = fs.readFileSync(at);
    // a binary file is judged by its name alone
    return fileHits(f, buf.includes(0) ? '' : buf.toString('utf8'));
  });
}
