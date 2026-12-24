// The rival study of a social order (LEDGER 4er): who the client is up
// against in their own city. The stored list of the sector and city is
// used when there is one; else the strategist names candidates and each
// is opened with our own page reader. A rival counts only when its page
// was opened; fewer than five is said; none is invented. The reader
// keeps to robots.txt. No paid service beyond the seat that studies.
import fs from 'node:fs';
import path from 'node:path';
import { answered } from './places-book.mjs';
import { notOwn } from './rival-own-page.mjs';
import { pickRivals } from './rivals.mjs';
import { studySystem } from './study-door.mjs';

const WANTED = 5;
const PAGE = 2000;
const CITIES = [['Abu Dhabi', 'أبوظبي', 'أبو ظبي'], ['Dubai', 'دبي'],
  ['Sharjah', 'الشارقة'], ['Ajman', 'عجمان'],
  ['Umm Al Quwain', 'أم القيوين'],
  ['Ras Al Khaimah', 'رأس الخيمة'], ['Fujairah', 'الفجيرة'],
  ['Al Ain', 'العين']];

/** The UAE cities the words name, by their English name. */
function citiesIn(...texts) {
  const all = texts.filter(Boolean).join(' \n ').toLowerCase()
    .replace(/[-_]+/g, ' ');
  return CITIES.filter((names) => names.some((n) => (/^[a-z]/i
    .test(n) ? new RegExp(`\\b${n.toLowerCase()}\\b`).test(all)
    : all.includes(n)))).map((names) => names[0]);
}

/** The one UAE city the words name; null when none or more than one. */
export function cityIn(...texts) {
  const found = citiesIn(...texts);
  return found.length === 1 ? found[0] : null;
}

const listOf = (text) => {
  const found = /\[[\s\S]*\]/.exec(text ?? '')?.[0];
  if (!found) throw new Error('the strategist gave no list');
  return JSON.parse(found);
};

/** Opens the search's places until five pages were read that name the
 * city. What the search gave of a place is not kept beyond its id (the
 * terms of the service): the name is the opened page's own title. */
async function opened(places, read, city) {
  const out = [], not = [], sources = [];
  for (const c of places) {
    if (out.length >= WANTED) break;
    if (!c.website) continue;
    try {
      const page = await read(c.website);
      // an error page is not the business's page
      if (page.status >= 400) {
        throw new Error(`the site answered ${page.status}`);
      }
      if (!citiesIn(page.title, page.markdown).includes(city)) {
        not.push({ placeId: c.id, why: `the page does not name ${city}` });
        continue;
      }
      // a review or guide is read and kept, never counted as a rival
      const other = notOwn(c.website, page.markdown);
      if (other) {
        sources.push({ placeId: c.id, url: c.website, why: other });
        continue;
      }
      out.push({ placeId: c.id, url: c.website, title: page.title ?? '',
        page: String(page.markdown).slice(0, PAGE) });
    } catch (e) {
      not.push({ placeId: c.id, why: String(e.message)
        .replace(c.website, 'the page') });
    }
  }
  return { out, not, sources };
}

/** Node's fetch skips a proxy unless told: the key is added there. */
function proxyHint(note, env = process.env) {
  return /HTTP 40[13]/.test(note) && (env.HTTPS_PROXY || env.https_proxy)
    && env.NODE_USE_ENV_PROXY !== '1' ? '. Set NODE_USE_ENV_PROXY=1 and '
    + 'run again: the call went past the proxy that adds the key' : '';
}

/** Rivals from the local search; `unsearched` says why there is none. */
async function found(o) {
  if (!o.find) return { unsearched: 'the local search is not connected' };
  await o.expect?.(1);
  const { places, note } = await o.find(
    o.sector.replace(/-/g, ' '), o.city);
  // a lookup the service answered is billed, even one with no place kept
  const billed = answered(places, note);
  if (billed) await o.book?.(1);
  // many small businesses have only a social page: kept to look at, by
  // id (the service's terms forbid keeping its names)
  const toLook = places.filter((p) => !p.website).map((p) => ({
    placeId: p.id, why: 'no website: look at its public social page' }));
  if (!places.length) {
    const none = `the local search gave no business: ${note}${
      proxyHint(note, o.env)}`;
    // an answered search is filed, empty or not: never paid for twice
    return billed ? { source: 'local search', notOpened: [], toLook: [],
      sources: [], rivals: [], none } : { unsearched: none };
  }
  const { out, not, sources } = await opened(places, o.read, o.city);
  const studies = out.length ? listOf(await o.ask({
    role: 'marketing-strategist', system: studySystem(),
    task: JSON.stringify({ sector: o.sector, city: o.city, rivals: out
      .map(({ url, title, page }) => ({ url, title, page })) }) })) : [];
  return { source: 'local search, opened pages', notOpened: not, toLook,
    sources,
    rivals: out.map((r) => ({ placeId: r.placeId, name: r.title,
      study: studies.find((s) => s.url === r.url)?.study ?? '' })) };
}

function stored(entry) {
  return { source: `stored list, read ${entry.readOn}`, notOpened: [],
    study: entry.study, rivals: entry.accounts.map((a) => ({
      name: a.handle, study: [a.reason].flat().join(' ') })) };
}

/** The study, filed once as `rivals.json` in the order's folder. `o`:
 * { dir, list, sector, city, find(words, city), read(url),
 *   ask({role,system,task}) }. */
export async function studyRivals(o) {
  const file = path.join(o.dir, 'rivals.json');
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const category = String(o.sector).toLowerCase().replace(/[^a-z]+/g, '-');
  const { entry } = pickRivals(o.list, category, o.city);
  const got = entry ? stored(entry) : await found(o);
  // nothing searched: nothing is filed, so a later run searches again
  if (got.unsearched) {
    return { sector: o.sector, city: o.city, rivals: [],
      note: got.unsearched };
  }
  const { none, ...filed } = got;
  const n = got.rivals.length;
  const look = got.toLook?.length ?? 0;
  const short = n >= WANTED ? [] : [`only ${n} of ${WANTED} rivals `
    + 'were opened'];
  const study = { sector: o.sector, city: o.city, ...filed,
    note: [...(none ? [none] : []), ...short, ...look ? [`${look} more `
      + 'have no website, to be looked at on their social page'] : [],
    ].join('; ') };
  fs.mkdirSync(o.dir, { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(study, null, 2)}\n`);
  return study;
}

/** The brief with the client's city and, where it is known, the study.
 * An order with no city keeps working: the client is asked, once, by
 * `askCity`. `texts` are what the open talk and the client wrote. */
export async function briefWithRivals(brief, o) {
  const city = brief.city ?? cityIn(...await o.texts())
    ?? cityIn(JSON.stringify(brief));
  if (!city) {
    await o.askCity();
    return brief;
  }
  const s = await studyRivals({ ...o, sector: brief.sector, city });
  return { ...brief, city, rivals: { note: s.note,
    list: s.rivals.map(({ name, study }) => ({ name, study })) } };
}
