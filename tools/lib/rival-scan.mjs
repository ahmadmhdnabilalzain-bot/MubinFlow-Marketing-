// The rival scan of the intake step (LEDGER 4yj): the biggest companies
// worldwide doing the client's kind of service, whatever the client's
// size; a weak or basic site is dropped. It looks through the research
// port (`search`, `read`: the shapes of packages/rival-find) and files
// rivals.json beside the signed intake, where the card sheet reads it.
import fs from 'node:fs';
import path from 'node:path';
import { scanFits, serviceWords } from './concept-rivals.mjs';
import { intakeOf } from './order-context.mjs';
import { paperPath } from './paper.mjs';

export const SCAN_RULE = '4yj: the biggest companies worldwide doing the '
  + 'same kind of service; weak or basic sites dropped; at most six kept';
/** A home page with less than this is weak or basic. */
export const WEAK = { textChars: 1500, links: 15 };

// pages about companies, not a company's own site
const NOT_A_SITE = new RegExp('(^|\\.)(wikipedia|youtube|linkedin|instagram|'
  + 'facebook|reddit|medium|forbes|clutch|g2|capterra|quora)\\.');
const RANK = '(top|best|biggest|largest)';
const A_LIST = new RegExp(`\\b${RANK}\\s+\\d+\\b|\\b\\d+\\s+${RANK}\\b|`
  + '\\blist of\\b', 'i');

const hostOf = (url) => {
  try { return new URL(url).host.replace(/^www\./, ''); } catch { return ''; }
};

// the second part of an ending such as co.uk or com.au
const SECOND = ['co', 'com', 'net', 'org', 'gov', 'ac', 'edu'];

/** The company's own label: before the ending, never `uk.` or `shop.`. */
function labelOf(host) {
  const parts = host.split('.').slice(0, -1);
  if (parts.length > 1 && SECOND.includes(parts.at(-1))) parts.pop();
  return parts.at(-1) ?? host;
}

/** The labels that are the client's own: their site's and their name's. */
function ownLabels(order) {
  const site = intakeOf(order).floor?.site?.value;
  const host = hostOf(String(site ?? ''));
  const name = String(order.names?.en ?? '').toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  return new Set([host && labelOf(host), name].filter(Boolean));
}

export const scanQueries = (words) => [
  `the world's largest ${words} companies, official website`,
  `biggest international ${words} brands, official website`];

async function candidates(words, search) {
  const seen = new Map();
  for (const q of scanQueries(words)) {
    for (const hit of await search.search(q)) {
      const host = hostOf(hit.url);
      if (!host || NOT_A_SITE.test(host) || A_LIST.test(hit.title ?? '')) {
        continue;
      }
      if (!seen.has(host)) seen.set(host, `https://${host}`);
    }
  }
  return seen;
}

function weakness(site) {
  if (!site) return 'not seen: the home page could not be read';
  if (site.text.length < WEAK.textChars) return 'a basic site: little on it';
  return site.links.length < WEAK.links
    ? 'a basic site: hardly any menus or pages' : '';
}

const firstLine = (text) => (text.split('\n')
  .map((l) => l.replace(/[#*_>[\]]|\(http[^)]*\)/g, '').trim())
  .find((l) => l.length > 15) ?? '').slice(0, 160);

/** How many rivals one scan reads off the web: a bound on the fetching. */
const SCAN_MAX = 6;

/** Reads each candidate's home page once. The name is the site's own
 * address label, so the never-name-a-rival gate has no generic word. */
export async function scanRivals(order, { search, sites }, now) {
  const rivals = [];
  const dropped = [];
  const own = ownLabels(order);
  const service = serviceWords(order);
  for (const [host, url] of await candidates(service, search)) {
    if (rivals.length >= SCAN_MAX) break;
    const name = labelOf(host);
    if (own.has(name)) continue;
    const site = await sites.read(url);
    const why = weakness(site);
    if (why) dropped.push({ name, url, why });
    else rivals.push({ name, url, line: firstLine(site.text) });
  }
  return { readOn: now.toISOString().slice(0, 10), rule: SCAN_RULE,
    for: { client: order.client, service }, rivals, dropped };
}

/** Where the scan of an order is filed; '' without a signed intake. */
export const rivalsFile = (order) => order?.rivals?.file ?? (order?.intake
  ?.file ? path.join(path.dirname(paperPath(order, order.intake.file)),
    'rivals.json') : '');

/** A list made for another client or an earlier service is kept beside
 * the new one, under its own date. */
function setAside(file, was) {
  const name = `rivals-superseded-${was.readOn}-${was.for.client ?? 'x'}-`
    + `${Date.now()}.json`;
  fs.renameSync(file, path.join(path.dirname(file), name));
}

const filedAt = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    return {};
  }
};

/** The intake step's scan: once per client and kind of service, never a
 * reason to refuse the order. Returns a line saying what happened. */
export async function scanAtIntake(order, ports, now = new Date()) {
  const file = rivalsFile(order);
  if (!file) return 'rival scan skipped: no signed intake';
  const was = fs.existsSync(file) ? filedAt(file) : undefined;
  if (was && scanFits(order, was)) return `rival scan already filed: ${file}`;
  if (!serviceWords(order)) {
    return 'rival scan skipped: the order names no kind of service in '
      + 'words; file them as sectorWords (4yj)';
  }
  if (!ports) return 'rival scan NOT RUN: no research key is stored (4yj)';
  try {
    const found = await scanRivals(order, ports, now);
    if (found.rivals.length === 0) {
      return 'rival scan found no strong site; nothing filed (4yj)';
    }
    if (was) setAside(file, was);
    fs.writeFileSync(file, `${JSON.stringify(found, null, 2)}\n`);
    return `rival scan filed: ${found.rivals.length} kept, `
      + `${found.dropped.length} dropped, ${file}`;
  } catch (x) {
    return `rival scan failed, run init or reintake again: ${x.message}`;
  }
}

/** The live research port, or null while no key is stored. */
export async function livePorts(env = process.env) {
  const key = env.MARKETING_CLAUDE_API_KEY;
  if (!key) return null;
  const { register } = await import('tsx/esm/api');
  register();
  const m = await import('../../packages/rival-find/src/live.ts');
  return { search: m.liveSearch(key), sites: m.liveSites(key) };
}

/** After `init` or `reintake`: the scan on the order just written. */
export async function intakeRivalStep(file, ports) {
  if (process.exitCode || !fs.existsSync(file)) return;
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  console.log(await scanAtIntake(order, ports === undefined
    ? await livePorts() : ports));
}
