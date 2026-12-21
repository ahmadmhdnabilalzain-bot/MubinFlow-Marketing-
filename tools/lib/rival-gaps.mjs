// The rival gap list (LEDGER 4sl, 4sn, 4so, 4sq): one file per launch
// service under org/rival-gaps/. A row says what a rival does best, what
// ours is, and the gap. A service launches only when no row is open.
import fs from 'node:fs';

const root = new URL('../../', import.meta.url).pathname;
export const GAPS_DIR = `${root}org/rival-gaps`;

export const SERVICES = ['website', 'logo', 'social-content', 'seo-geo',
  'social-campaigns'];
/** What a client meets (4sl); every rival has a row for each. */
export const ASPECTS = ['work', 'speed', 'experience', 'arabic',
  'after-sale', 'delivery', 'price'];
/** A capability row from a cap map (W-CAP-INTAKE): the technique is in
 * the row id, so it is not one of the seven every rival must cover, and
 * its rival may be a tool outside the service's rival list. */
export const CAPABILITY_ASPECT = 'capability';
export const STATUSES = ['open', 'building', 'closed-with-proof',
  'exception', 'after-launch'];
/** The owner's deferrals (4wa Arabic, 4we 4K, 4wh three video rows): an
 * after-launch row names one of these in `deferredBy` and a `due` date;
 * it does not hold the launch gate. */
export const DEFERRALS = ['4wa', '4we', '4wh'];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const isIsoDate = (v) => typeof v === 'string' && ISO_DATE.test(v)
  && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v);
/** The only exceptions to 4sn (4so). */
export const EXCEPTIONS = ['domains-hosting', 'outside-uae',
  'ugc-shoots'];
/** The owner's later exception (4ti): no Figma, ChatGPT or similar
 * assistant app or plug-in, and no connection to them. */
export const EXCEPTIONS_4TI = ['figma-chatgpt-apps'];
/** The owner's rule (4tj): we sell no templates, theme packs or
 * ready-made sector sites; every design is made for its client. */
export const EXCEPTIONS_4TJ = ['templates'];
/** The owner skips these (4tk): game assets, courses, a labs page and
 * a newsletter of our own. A newsletter made for a client as a service
 * is not skipped: its row says `clientService: true`. */
export const EXCEPTIONS_4TK = ['game-assets', 'courses', 'labs',
  'newsletter'];
/** The owner's four exceptions (4ue): these ids only, nothing else. */
export const EXCEPTIONS_4UE = ['owner-exception'];
/** The owner's rule (4wb): we sell no self-serve generators or
 * editors; the work is a designed service with set change rounds. */
export const EXCEPTIONS_4WB = ['self-serve'];
/** The owner's rule (4wd): no edit-any-time app feature, and no
 * studio brief or meetings; the brief is the order chat. */
export const EXCEPTIONS_4WD = ['app-edits', 'studio-meetings'];
/** 4wy: "exclude all four from the logo service at launch, because
 * they are separate services and we don't offer them" (naming, brand
 * strategy, packaging design, digital business-card platforms). */
export const EXCEPTIONS_4WY = ['logo-scope'];
/** 4wz: "Yea exclude human call." We offer no monthly review call or
 * other human call in the ads package; the client has the live
 * dashboard and the written monthly report. */
export const EXCEPTIONS_4WZ = ['human-calls'];
export const IDS_4UE = ['website.wix.cap43', 'website.lovable.cap23',
  'website.wix.cap46', 'website.figma.cap31'];
const SKIPPED = new RegExp('game assets?|weapons|sprites|courses?|\\blabs?\\b'
  + '|newsletters?', 'i');
export function isSkippedRow(row) {
  const t = flat(row.capability ?? '');
  return typeof t === 'string' && SKIPPED.test(t)
    && row.clientService !== true;
}
const TEMPLATE = new RegExp('\\b(?:templates?|theme packs?|ready-?made'
  + '|sector sites?|(?:ui |starter )?kits?)\\b', 'i');
/** A capability that is stored templates or ready-made sites. */
export function isTemplateRow(row) {
  const t = flat(row.capability ?? '');
  return typeof t === 'string' && TEMPLATE.test(t);
}
const APP = /\b(?:plug-?ins?|apps?|extensions?|mcp|gpts?)\b/i;
const ASSISTANT = /\b(?:figma|chatgpt|gpts?|claude|copilot|gemini|openai)\b/i;
/** A capability that is an assistant or Figma app or plug-in. */
export function isAssistantApp(row) {
  const t = flat(row.capability ?? '');
  return typeof t === 'string' && APP.test(t) && ASSISTANT.test(t);
}
/** Rivals beyond the org/*-rivals.json files (4iq showcases, 4ip). */
export const EXTRA = { website: [
  { id: 'obys-agency', url: 'https://obys.agency' },
  { id: 'apple-siri', url: 'https://www.apple.com/siri/' },
  { id: 'overrrides', url: 'https://overrrides.com' },
  { id: 'lovable', url: 'https://lovable.dev' },
  { id: 'figma', url: 'https://www.figma.com/sites/' },
  { id: 'wix', url: 'https://www.wix.com' }] };

const json = (f) => JSON.parse(fs.readFileSync(`${root}org/${f}`, 'utf8'));
const urlOf = (r) => r.url ?? (r.host ? `https://${r.host}` : r.id);
const ids = (f) => json(f).rivals.map((r) => ({ id: r.id, url: urlOf(r) }));

/** The rivals a service must be compared with. */
export function rivalsOf(service) {
  const own = {
    website: () => ids('design-rivals.json'),
    logo: () => ids('brand-rivals.json'),
    'social-content': () => ids('social-rivals.json'),
    'social-campaigns': () => ids('social-rivals.json'),
    'seo-geo': () => ids('seo-rivals.json'),
  }[service]();
  const all = [...own, ...(EXTRA[service] ?? [])];
  return [...new Map(all.map((r) => [r.id, r])).values()];
}

export function readGaps(service) {
  return JSON.parse(fs.readFileSync(`${GAPS_DIR}/${service}.json`, 'utf8'));
}

/** Text is a string, or a list of lines (JSON lines stay under 80). */
export const flat = (v) => (Array.isArray(v) ? v.join(' ') : v);
const str = (v) => typeof flat(v) === 'string' && flat(v).trim().length > 0
  && (!Array.isArray(v) || v.every((x) => typeof x === 'string'));

/** Problems in one row, in plain words. */
export function rowProblems(row, known, service) {
  const p = [], at = `row ${row?.id ?? '?'}`;
  for (const k of ['id', 'rival', 'ours', 'gap', 'unit']) {
    if (!str(row[k])) p.push(`${at}: ${k} is empty`);
  }
  const cap = row.aspect === CAPABILITY_ASPECT
    && /^[a-z0-9][a-z0-9-]*$/.test(row.rival ?? '');
  if (!known.has(row.rival) && !cap) {
    p.push(`${at}: unknown rival ${row.rival}`);
  }
  const a = row.aspect, c = row.capability;
  if (str(a) === str(c)) p.push(`${at}: give an aspect or a capability`);
  if (str(a) && !ASPECTS.includes(a) && a !== CAPABILITY_ASPECT) {
    p.push(`${at}: aspect ${a}`);
  }
  if (JSON.stringify(row).includes('effects-verdicts')) {
    p.push(`${at}: cites org/effects-verdicts.json, which is void (4tl)`);
  }
  const t = row.theirBest;
  if (!t || !str(t.url) || !str(t.what) || !str(t.evidence)) {
    p.push(`${at}: theirBest needs url, what and evidence`);
  }
  if (!STATUSES.includes(row.status)) p.push(`${at}: status`);
  if (row.status === 'closed-with-proof' && !str(row.proof)) {
    p.push(`${at}: closed without proof`);
  }
  if (row.status === 'closed-with-proof' && str(row.proof)
    && !row.proof.startsWith('private:')
    && !fs.existsSync(`${root}${row.proof}`)) {
    p.push(`${at}: proof ${row.proof} is not a file`);
  }
  const late = row.status === 'after-launch';
  if (late && !DEFERRALS.includes(row.deferredBy)) {
    p.push(`${at}: after-launch needs deferredBy, one of `
      + DEFERRALS.join(', '));
  }
  if (late && !isIsoDate(row.due)) {
    p.push(`${at}: after-launch needs a due date (YYYY-MM-DD)`);
  }
  if (!late && (row.deferredBy !== undefined || row.due !== undefined)) {
    p.push(`${at}: deferredBy and due belong to after-launch rows only`);
  }
  const x = row.exception;
  if ((row.status === 'exception') !== (x !== undefined)) {
    p.push(`${at}: status exception and an exception go together`);
  }
  const kinds = { '4so': EXCEPTIONS, '4ti': EXCEPTIONS_4TI,
    '4tj': EXCEPTIONS_4TJ, '4tk': EXCEPTIONS_4TK,
    '4ue': EXCEPTIONS_4UE, '4wb': EXCEPTIONS_4WB,
    '4wd': EXCEPTIONS_4WD, '4wy': EXCEPTIONS_4WY,
    '4wz': EXCEPTIONS_4WZ }[x?.ledger];
  if (x !== undefined && (!kinds || !kinds.includes(x.kind)
    || !str(x.why))) {
    p.push(`${at}: an exception names 4so, 4ti, 4tj, 4tk, 4ue, 4wb, 4wd,`
      + ' 4wy or 4wz, a kind and why');
  }
  if (x?.ledger === '4wy' && service !== undefined && service !== 'logo') {
    p.push(`${at}: 4wy covers the logo service only`);
  }
  if (x?.ledger === '4wz' && service !== undefined
    && service !== 'social-campaigns') {
    p.push(`${at}: 4wz covers the social-campaigns service only`);
  }
  if (x?.ledger === '4ue' && !IDS_4UE.includes(row.id)) {
    p.push(`${at}: 4ue covers only ${IDS_4UE.join(', ')}`);
  }
  const o = x?.ledger === '4ue' && IDS_4UE.includes(row.id);
  if (isSkippedRow(row) && x?.ledger !== '4tk' && !o) {
    p.push(`${at}: game assets, courses, labs, newsletter: 4tk exception`);
  }
  if (isTemplateRow(row) && x?.ledger !== '4tj' && !o) {
    p.push(`${at}: templates and ready-made sites are a 4tj exception`);
  }
  if (isAssistantApp(row) && x?.ledger !== '4ti' && !o) {
    p.push(`${at}: an assistant or Figma app must be a 4ti exception`);
  }
  return p;
}

/** Problems in a whole file: schema, then coverage of every rival. */
export function fileProblems(service, data) {
  const p = [];
  if (data.service !== service) p.push(`service is not ${service}`);
  if (!Array.isArray(data.rows)) return [...p, 'rows is not a list'];
  const rivals = rivalsOf(service), known = new Set(rivals.map((r) => r.id));
  const seen = new Set();
  for (const row of data.rows) {
    if (seen.has(row.id)) p.push(`duplicate row ${row.id}`);
    seen.add(row.id);
    p.push(...rowProblems(row, known, service));
  }
  for (const r of rivals) for (const a of ASPECTS) {
    const hit = data.rows.some((x) => x.rival === r.id && x.aspect === a);
    if (!hit) p.push(`no row: ${r.id} / ${a}`);
  }
  return p;
}

/** The launch gate: refuses a service with any open or building row.
 * An after-launch row (4wa, 4we, 4wh) does not hold it; it is listed. */
export function launchGate(service, data) {
  const problems = fileProblems(service, data);
  const open = data.rows.filter((r) =>
    r.status === 'open' || r.status === 'building').map((r) => r.id);
  const deferred = data.rows.filter((r) => r.status === 'after-launch')
    .map((r) => r.id);
  return { ok: problems.length === 0 && open.length === 0,
    open, deferred, problems };
}

export function counts(data) {
  const n = { open: 0, building: 0, 'closed-with-proof': 0, exception: 0,
    'after-launch': 0 };
  for (const r of data.rows) n[r.status] = (n[r.status] ?? 0) + 1;
  return n;
}
