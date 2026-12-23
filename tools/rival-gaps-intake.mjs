// Moves the capability rows that cap-map workers file at
// org/rival-gaps/pending/<group>.json into the gap list of their service
// (W-CAP-INTAKE). A group maps to a service; every row gets the aspect
// "capability" (the technique stays in the row id), is checked with the
// rival-gaps validator, and is appended to org/rival-gaps/<service>.json
// in that file's own formatting. A pending file goes once its rows are in.
//   node tools/rival-gaps-intake.mjs [--check]
import fs from 'node:fs';
import { CAPABILITY_ASPECT, GAPS_DIR, SERVICES, fileProblems,
  rivalsOf, rowProblems } from './lib/rival-gaps.mjs';
import { pathToFileURL } from 'node:url';

export const PENDING_DIR = `${GAPS_DIR}/pending`;
const GROUPS = [[/^web-[a-z0-9]+$/, 'website'],
  [/^video-[a-z0-9]+$/, 'social-content'],
  [/^social-static$/, 'social-content']];

/** The service a map group files into, or undefined. */
export function serviceOf(group) {
  const hit = GROUPS.find(([re]) => re.test(String(group)));
  return hit && SERVICES.includes(hit[1]) ? hit[1] : undefined;
}

export const pendingFiles = (dir = PENDING_DIR) => (fs.existsSync(dir)
  ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : []);

const TAIL = '\n ]\n}';

/** The row as the gap files print it: one space a level, rows at 2. */
export const rowText = (row) => JSON.stringify(row, null, 1)
  .split('\n').map((l) => `  ${l}`).join('\n');

/** Target text with the rows appended; untouched bytes stay as they are. */
export function appendRows(text, rows) {
  const at = text.lastIndexOf(TAIL);
  if (at < 0 || rows.length === 0) return rows.length ? null : text;
  const add = rows.map(rowText).join(',\n');
  return `${text.slice(0, at)},\n${add}${text.slice(at)}`;
}

/** A row with its own capability text keeps it (the gap files take an
 * aspect or a capability, not both); any other gets the aspect. */
export function asCapability(raw) {
  const { aspect, ...rest } = raw;
  void aspect;
  return rest.capability === undefined
    ? { ...raw, aspect: CAPABILITY_ASPECT } : rest;
}

/** One pending file: the rows to add and the reasons to refuse it. */
export function plan(name, data, have) {
  const group = name.replace(/\.json$/, ''), service = serviceOf(group);
  const out = { name, service, rows: [], problems: [] };
  if (!service) {
    out.problems.push(`${name}: group ${group} maps to no service`);
    return out;
  }
  if (!Array.isArray(data.rows)) {
    out.problems.push(`${name}: rows is not a list`);
    return out;
  }
  const known = new Set(rivalsOf(service).map((r) => r.id)), seen = new Set();
  for (const raw of data.rows) {
    const row = asCapability(raw);
    out.problems.push(...rowProblems(row, known, service)
      .map((m) => `${name}: ${m}`));
    if (seen.has(row.id)) out.problems.push(`${name}: duplicate ${row.id}`);
    seen.add(row.id);
    if (!have(service).has(row.id)) out.rows.push(row);
  }
  return out;
}

/** Runs the intake. A file with a bad row is refused whole and stays;
 * the others go in. With write false it only reports. */
export function intake({ pendingDir = PENDING_DIR, gapsDir = GAPS_DIR,
  write = true } = {}) {
  const texts = {}, ids = {}, plans = [], problems = [];
  const load = (s) => {
    texts[s] ??= fs.readFileSync(`${gapsDir}/${s}.json`, 'utf8');
    ids[s] ??= new Set(JSON.parse(texts[s]).rows.map((r) => r.id));
    return ids[s];
  };
  for (const name of pendingFiles(pendingDir)) {
    let data;
    try { data = JSON.parse(fs.readFileSync(`${pendingDir}/${name}`, 'utf8')); }
    catch (e) { problems.push(`${name}: not JSON (${e.message})`); continue; }
    const p = plan(name, data, load);
    problems.push(...p.problems);
    if (!p.problems.length) {
      plans.push(p);
      for (const r of p.rows) ids[p.service].add(r.id);
    }
  }
  const added = Object.fromEntries(SERVICES.map((s) => [s, 0]));
  const refused = problems.length, merge = [];
  apply(plans, texts, added, merge);
  if (!merge.length && write) finish(plans, texts, pendingDir, gapsDir);
  if (merge.length) Object.keys(added).forEach((k) => { added[k] = 0; });
  return { added, problems: [...problems, ...merge], refused,
    files: merge.length ? [] : plans.map((p) => p.name) };
}

function apply(plans, texts, added, problems) {
  for (const p of plans) {
    const next = appendRows(texts[p.service], p.rows);
    if (next === null) {
      problems.push(`${p.name}: ${p.service}.json has an unexpected end`);
      continue;
    }
    texts[p.service] = next; added[p.service] += p.rows.length;
  }
  for (const s of SERVICES) {
    if (!added[s]) continue;
    const bad = fileProblems(s, JSON.parse(texts[s]));
    problems.push(...bad.map((m) => `${s}.json: ${m}`));
  }
}

function finish(plans, texts, pendingDir, gapsDir) {
  for (const s of new Set(plans.filter((p) => p.rows.length)
    .map((p) => p.service))) {
    fs.writeFileSync(`${gapsDir}/${s}.json`, texts[s]);
  }
  for (const p of plans) fs.rmSync(`${pendingDir}/${p.name}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (process.argv.includes('--check')) {
    const waiting = pendingFiles();
    if (waiting.length) {
      console.error(`pending rival-gap files wait: ${waiting.join(', ')}`);
      console.error('run: node tools/rival-gaps-intake.mjs');
      process.exit(1);
    }
  } else {
    const r = intake();
    for (const [s, n] of Object.entries(r.added)) {
      if (n) console.log(`${s}: ${n} rows added`);
    }
    console.log(`files taken in: ${r.files.length}`);
    for (const m of r.problems) console.error(m);
    if (r.problems.length) process.exit(1);
  }
}
