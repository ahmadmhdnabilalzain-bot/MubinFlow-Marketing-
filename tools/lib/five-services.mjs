// The owner's five services and no other (LEDGER 5di): website; logo and
// identity; social media content; search; paid ads management. Nothing
// else may be sold, and no removed service, document or name may return
// in any tracked file.
import { execFileSync } from 'node:child_process';
import { ledgerQuote } from './ledger-quote.mjs';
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

/** What a client can order, by id, at each place it is offered. */
export const OFFERED = {
  chats: ['website', 'logo', 'social-content', 'seo-geo',
    'social-campaigns'],
  prices: ['social-package-1', 'social-package-2', 'seo-geo',
    'logo-identity', 'website', 'extra-card-name'],
  packages: ['social-package-1', 'social-package-2'],
  intakes: ['website', 'logo-identity', 'organic-social',
    'search-optimisation', 'paid-social'] };

const extra = (place, ids) => ids.filter((i) => !OFFERED[place].includes(i))
  .map((i) => `${place} offers ${i}`);

/** Why a service chat, price, package or intake form offers more than the
 * five. The inputs are the files' parsed contents and the intake ids. */
export function offeredProblems({ chats, prices, packages, intakes }) {
  return [
    ...extra('chats', chats.services.map((s) => s.id)),
    ...chats.services.filter((s) => !(s.intake in SERVICE_OF))
      .map((s) => `chat ${s.id} opens intake ${s.intake}`),
    ...extra('prices', prices.items.map((i) => i.id)),
    ...extra('packages', packages.packages.map((p) => p.id)),
    ...extra('intakes', intakes)];
}

/** The catalogue row each chat sells. */
const ROW_OF_CHAT = { website: 'website', logo: 'logo-identity',
  'social-content': 'organic-social', 'seo-geo': 'search-optimisation',
  'social-campaigns': 'paid' };

const CHAT_OF_PACKAGE = {
  'social-content-scheduling': 'social-content',
  'paid-ads-management': 'social-campaigns' };

/** Why the catalogue's services are not five, under one name each. A row
 * with a `kind` is a part of a service, or always in scope: not counted. */
export function nameProblems(catalogue, { chats, packages }) {
  const sold = (catalogue.services ?? []).filter((s) => !s.kind);
  const out = sold.length === 5 ? []
    : [`${sold.length} rows are services, not five`];
  for (const chat of chats.services) {
    const row = sold.find((s) => s.id === ROW_OF_CHAT[chat.id]);
    // website and logo keep their route's pinned name (LEDGER 4dz)
    const name = (catalogue.routes ?? [])
      .find((r) => r.id === chat.id)?.name ?? chat.name.en;
    if (row?.name !== name) {
      out.push(`${ROW_OF_CHAT[chat.id]} is named "${row?.name}", `
        + `not "${name}"`);
    }
  }
  for (const p of packages.services ?? []) {
    const chat = chats.services.find((c) => c.id === CHAT_OF_PACKAGE[p.id]);
    if (p.name !== chat?.name.en) {
      out.push(`package service is named "${p.name}"`);
    }
  }
  return out;
}

const words = (...alternatives) => new RegExp(alternatives.join('|'), 'i');
const COUNT_RULE = 'a count of services other than five';
const LOGO_PACKS = /^skills\/(business-kit|logo-designer)\//;
/** The old pool and its copies: nothing of it changes before the owner
 * says so. */
const OLD_POOL = new RegExp('^(skills/|knowledge-index/|evals/'
  + '|org/(knowledge-pool|pool-|settled/)|docs/rules-register/)');
/** Whether a rule reads this file. */
const reads = (b, file) => (!b.only || b.only.test(file))
  && !b.except?.test(file);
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
  // Service-shaped forms only: photography, outdoor, press, retail,
  // print and vehicle are ordinary craft words and stay writable.
  { name: 'UGC, creators and talent', re: words('\\bugc\\b', 'influencer',
    'talent[ _-](sign|release|book|brief|roster|fee)', '\\btalent-',
    'creator[ _-](brief|script|shortlist|fee|booking)') },
  { name: 'photography and videography', re: words('videograph',
    'photo(graph(y|er)|[ _-]?shoot)[ _-](service|package|booking)') },
  { name: 'company profile', re: words('company[ _-]profile') },
  { name: 'signage and vehicle', re: words('\\bsignage\\b', '\\blivery\\b',
    'vehicle[ _-](livery|wrap|graphics)') },
  { name: 'printing and stands', re: words('print(ing)?[ _-]vendor',
    'printing[ _-](service|order|quote)', 'exhibition[ _-](stand|booth)',
    'stand[ _-]design') },
  { name: 'other media buying', re: words(
    'outdoor[ _-](ad|advertis|media|site|campaign|permit)', 'billboard',
    'radio[ _-](ad|spot|campaign|buy|script)', 'retail[ _-]media',
    'press[ _-](buy|release|ad\\b|advert)', 'uae-media-buying',
    'microsoft[ _-]ads', '\\bdv360\\b', 'trading[ _-]desk') },
  { name: 'mail platforms', re: words('mailchimp') },
  { name: 'items we do not make', re: words('\\bbrochures?\\b',
    '\\bflyers?\\b', '\\bleaflets?\\b', '\\bpodcasts?\\b',
    '\\bpress ads\\b', '\\broll-ups?\\b', '\\bbooklets?\\b',
    '\\bannual reports?\\b', 'packaging design', 'menu design',
    '\\btrade (show|stand)s?\\b', '\\bnewsletters?\\b') },
  { name: 'items off the logo list', re: words('compliment[ -]?slips?',
    'social([ -]and[ -]whatsapp)?[ -]kit', '(cover|header)[ -]banners?') },
  { name: COUNT_RULE, re: words(
    '\\b(two|three|four|six|seven|eight|nine|ten|eleven|twelve|[2-46-9]|' +
      '[1-9]\\d)[ -]((client|agency|marketing|core|sold|main)[ -])?services\\b',
    '\\bsix[ -]service\\b', '\\bsixth[ -]service\\b',
    '(ست|ستة|سبع|سبعة|أربع|أربعة) خدمات', 'خدمة سادسة') },
  { name: 'digital cards', re: words('digital[ -](business[ -])?cards?\\b',
    'digital[ -]?card[ -]?page', 'wallet[ -]pass', '\\bnfc (record|tag|chip)',
    '\\bvcard/') },
  // words the billing code and the other services use rightly
  { name: 'items off the logo list, in its packs', only: LOGO_PACKS,
    re: words('\\benvelopes?\\b', '\\binvoices?\\b', 'saddle', '\\bspine\\b',
      '\\bstitched booklet', 'packaging', 'bilingualProfile',
      'profile (page|booklet|text)\\b', 'profile (and|or) (a )?(kit|report)',
      '\\bprofile or report',
      '\\b(wall|shop) signs?\\b',
      '\\b(clinic|company|company\'s|UAE|first) profiles?\\b' +
        '(?![ -](picture|photo))',
      '\\b(one|loud|first|page) spreads?\\b') },
  // the owner: no Pinterest, in ads or posting (LEDGER 5di, 5dk)
  { name: 'Pinterest', except: OLD_POOL, re: words('pinterest') },
];

/** Records of what was done, never edited to fit a later rule, and
 * experiments and built jobs that nothing imports. */
export const HISTORY = [
  ['LEDGER.md', 'the owner\'s decisions, as given'],
  ['HANDOVER.md', 'the lead\'s state of work'],
  ['docs/ledger', 'closed decisions'],
  ['docs/history/', 'chat history'],
  ['docs/verification/', 'filed runs and reviews'],
  ['docs/audit/', 'dated record'],
  ['docs/briefs/', 'briefs: a unit of work as it was given'],
  ['docs/research/', 'studies as read'],
  ['docs/benchmarks/', 'studies as read'],
  ['spend/', 'record of money paid, never edited'],
  ['org/gone-by-owner.json', 'the list of deleted files, by path'],
  ['org/clean-up-same.json', 'a list of files, by path'],
  ['org/unused-files-allow.json', 'a list of files, by path'],
  ['internal/INT-seo-launch/usage.jsonl',
    'record of money paid, never edited'],
  ['docs/assessment/', 'assessments as made'],
  ['org/acceptance/', 'acceptance records'],
  ['lab/', 'experiments'],
  ['jobs/', 'built jobs'],
  ['tools/fixtures/website-order/', 'records of one old order'],
];

/** History whose lines may name a removed thing but may not miscount the
 * services: these folders are still read as guidance. */
export const COUNTED = ['docs/briefs/', 'docs/ledger/'];

/** The rules that read one tracked file: all, the count alone, or none. */
export function rulesFor(file) {
  if (GUARDS.has(file)) return [];
  if (COUNTED.some((p) => file.startsWith(p))) {
    return BANNED.filter((b) => b.name === COUNT_RULE);
  }
  return HISTORY.some(([p]) => file === p || file.startsWith(p)) ? [] : BANNED;
}

/** Files that must name a removed thing to keep it out. */
export const GUARDS = new Set(['tools/lib/five-services.mjs',
  'tools/five-services.test.mjs', 'tools/lib/no-email-marketing.mjs',
  'tools/no-email-marketing.test.mjs',
  'tools/owner-noes-product.test.mjs',
  'tools/lib/five-services-allowed.json']);

/** What one file holds of the removed services: [{ file, name, hit }]. */
export function fileHits(file, text) {
  return BANNED.filter((b) => reads(b, file)).flatMap((b) => {
    const hit = b.re.exec(file) ?? b.re.exec(text);
    return hit ? [{ file, name: b.name, hit: hit[0] }] : [];
  });
}

const trackedFiles = (root) => execFileSync('git', ['ls-files', '-z'],
  { cwd: root, maxBuffer: 1 << 27 }).toString().split('\0').filter(Boolean);

/** The lines, trimmed, of one file that name a removed thing; the file's
 * own path counts as a line when it does. */
export function hitLines(file, text, rules = BANNED) {
  const named = (t) => rules.some((b) => reads(b, file) && b.re.test(t));
  return [file, ...text.split('\n').map((l) => l.trim())]
    .filter((l) => named(l) && !ledgerQuote(file, l));
}

/** { file: hit lines } over every tracked file not history or a guard. */
export function treeLines(root = ROOT) {
  return Object.fromEntries(trackedFiles(root).flatMap((f) => {
    const rules = rulesFor(f);
    if (!rules.length) return [];
    const at = path.join(root, f);
    if (!fs.existsSync(at) || !fs.statSync(at).isFile()) return [];
    const buf = fs.readFileSync(at);
    // a binary file is judged by its name alone
    const text = buf.includes(0) ? '' : buf.toString('utf8');
    const lines = hitLines(f, text, rules);
    return lines.length ? [[f, lines]] : [];
  }));
}

export const ALLOWED = JSON.parse(fs.readFileSync(
  new URL('./five-services-allowed.json', import.meta.url), 'utf8'));

/** A row is [reason, ...pieces of the line]; the reason is a key of
 * reasons or says in itself what the line is about. */
function fileProblems(file, lines, rows, reasons) {
  const left = [...lines];
  const gone = rows.flatMap(([why, ...pieces]) => {
    const line = pieces.join('');
    const at = left.indexOf(line);
    if (at < 0) return [`${file}: listed, gone: ${line}`];
    left.splice(at, 1);
    const said = reasons[why] ?? (why.split(' ').length > 2 ? why : null);
    return said ? [] : [`${file}: no reason: ${line}`];
  });
  return [...left.map((l) => `${file}: not listed: ${l}`), ...gone];
}

/** The list with every key ending in "*" put under the one file it
 * starts: a path too long for a line of the list is cut that way. */
export function fullKeys(files, names) {
  const out = {};
  const bad = [];
  for (const [key, rows] of Object.entries(files)) {
    const hits = key.endsWith('*')
      ? names.filter((n) => n.startsWith(key.slice(0, -1))) : [key];
    if (hits.length === 1) out[hits[0]] = [...(out[hits[0]] ?? []), ...rows];
    else bad.push(`${key}: stands for ${hits.length} files`);
  }
  return { files: out, bad };
}

export function listProblems(found, { reasons, files }) {
  const full = fullKeys(files, Object.keys(found));
  const names = [...new Set([...Object.keys(found),
    ...Object.keys(full.files)])];
  return [...full.bad, ...names.flatMap((f) =>
    fileProblems(f, found[f] ?? [], full.files[f] ?? [], reasons))];
}
