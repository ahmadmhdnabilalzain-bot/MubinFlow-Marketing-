// The rival study of a social order (LEDGER 4er): who the client is up
// against in their own city. The stored list of the sector and city is
// used when there is one; else the strategist names candidates and each
// is opened with our own page reader. A rival counts only when its page
// was opened; fewer than five is said; none is invented. The reader
// keeps to robots.txt. No paid service beyond the seat that studies.
import fs from 'node:fs';
import path from 'node:path';
import { pickRivals } from './rivals.mjs';

const WANTED = 5;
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

const FIND = 'Name up to ten businesses that compete with a business of '
  + 'this sector in this UAE city, each with its own web address. Name '
  + 'only businesses you know to exist there. Answer with a JSON list '
  + 'only: [{"name":"","url":""}]';
const STUDY = 'From the opened pages alone, say for each rival what it '
  + 'offers, how it speaks and what the client can do better. Invent '
  + 'nothing the page does not show. Answer with a JSON list only: '
  + '[{"url":"","study":""}]';

/** Opens candidates until five pages were read that name the city. */
async function opened(candidates, read, city) {
  const out = [], not = [];
  for (const c of candidates) {
    if (out.length >= WANTED) break;
    if (!/^https?:\/\//.test(c?.url ?? '') || !c.name) continue;
    try {
      const page = await read(c.url);
      if (!citiesIn(page.title, page.markdown).includes(city)) {
        not.push({ url: c.url, why: `the page does not name ${city}` });
        continue;
      }
      out.push({ name: c.name, url: c.url, title: page.title ?? '',
        page: String(page.markdown).slice(0, 3000) });
    } catch (e) {
      not.push({ url: c.url, why: String(e.message) });
    }
  }
  return { out, not };
}

async function found(o) {
  const task = JSON.stringify({ sector: o.sector, city: o.city });
  const { out, not } = await opened(listOf(await o.ask(
    { role: 'marketing-strategist', system: FIND, task })), o.read, o.city);
  const studies = out.length ? listOf(await o.ask({
    role: 'marketing-strategist', system: STUDY,
    task: JSON.stringify({ sector: o.sector, city: o.city,
      rivals: out }) })) : [];
  return { source: 'opened pages', notOpened: not,
    rivals: out.map(({ page: _, ...r }) => ({ ...r,
      study: studies.find((s) => s.url === r.url)?.study ?? '' })) };
}

function stored(entry) {
  return { source: `stored list, read ${entry.readOn}`, notOpened: [],
    study: entry.study, rivals: entry.accounts.map((a) => ({
      name: a.handle, study: [a.reason].flat().join(' ') })) };
}

/** The study, filed once as `rivals.json` in the order's folder. `o`:
 * { dir, list, sector, city, ask({role,system,task}), read(url) }. */
export async function studyRivals(o) {
  const file = path.join(o.dir, 'rivals.json');
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const category = String(o.sector).toLowerCase().replace(/[^a-z]+/g, '-');
  const { entry } = pickRivals(o.list, category, o.city);
  const got = entry ? stored(entry) : await found(o);
  const n = got.rivals.length;
  const study = { sector: o.sector, city: o.city, ...got,
    note: n >= WANTED ? '' : `only ${n} of ${WANTED} rivals were opened` };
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
