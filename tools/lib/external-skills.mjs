// Skills brought in from public sources (skills/external/<name>/).
// The data in org/external-skills.json names each one, its source, its
// licence, the SHA-256 of every file and the agents that hold it. A name
// that starts with "_" is our own text (the bridge), not a copy.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const EXT_DIR = 'skills/external';
export const DATA_FILE = 'org/external-skills.json';
export const DENY_FILE = 'org/external-deny.json';
export const LICENCE_OK =
  /^(MIT|Apache-2\.0|BSD(-[23]-Clause)?|ISC|CC0(-1\.0)?)$/;
const HEX = /^[0-9a-f]{64}$/;

export const sha256 = (buf) => crypto.createHash('sha256')
  .update(buf).digest('hex');

const read = (root, rel) => JSON.parse(
  fs.readFileSync(path.join(root, rel), 'utf8'));

export function loadExternal(root) {
  const file = path.join(root, DATA_FILE);
  return fs.existsSync(file) ? read(root, DATA_FILE).skills ?? [] : [];
}

// A pattern's `re` may be a list of parts, joined with "|", so that no
// line of the data passes 80 characters.
export const loadDeny = (root) => read(root, DENY_FILE).patterns
  .map((p) => ({ ...p, re: new RegExp([p.re].flat().join('|'),
    p.flags ?? '') }));

export const isOwn = (skill) => skill.name.startsWith('_');

// The folders `skills/external/<name>` held by an agent: our own text
// first, then the copies in name order.
export function externalFor(skills, agentId) {
  const held = skills.filter((s) => (s.agents ?? []).includes(agentId));
  const own = held.filter(isOwn).map((s) => s.name).sort();
  const rest = held.filter((s) => !isOwn(s)).map((s) => s.name).sort();
  return [...own, ...rest].map((n) => `external/${n}`);
}

// Every file under a directory, as sorted posix paths from it.
export function filesUnder(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.relative(dir, path.join(e.parentPath, e.name))
      .split(path.sep).join('/')).sort();
}

// Long hashes go on a line of their own so no line passes 80 characters.
export function formatData(data) {
  const text = JSON.stringify(data, null, 2).split('\n').map((l) => {
    const m = /^(\s*)("(?:sha256|upstream)"):\s("[0-9a-f]{64}",?)$/.exec(l);
    return m ? `${m[1]}${m[2]}:\n${m[1]}  ${m[3]}` : l;
  }).join('\n');
  return `${text}\n`;
}

function shape(s, out) {
  const at = `${DATA_FILE}: ${s.name}`;
  if (!/^_?[a-z0-9][a-z0-9-]*$/.test(s.name)) out.push(`${at}: bad name`);
  if (!Array.isArray(s.files) || s.files.length === 0) {
    out.push(`${at}: no files listed`);
  }
  for (const f of s.files ?? []) {
    if (!HEX.test(f.sha256 ?? '')) out.push(`${at}: ${f.path}: bad hash`);
    if (f.upstream !== undefined && !HEX.test(f.upstream)) {
      out.push(`${at}: ${f.path}: bad upstream hash`);
    }
  }
  if (!Array.isArray(s.agents) || s.agents.length === 0) {
    out.push(`${at}: no agent holds it`);
  }
}

function provenance(s, listed, out) {
  const at = `${DATA_FILE}: ${s.name}`;
  if (isOwn(s)) return;
  if (!LICENCE_OK.test(s.licence ?? '')) {
    out.push(`${at}: licence "${s.licence}" is not MIT, Apache-2.0, BSD, `
      + 'ISC or CC0');
  }
  if (!s.licenceFile || !listed.has(s.licenceFile)) {
    out.push(`${at}: the licence file is not among its files`);
  }
  if (!listed.has('PROVENANCE.md')) out.push(`${at}: no PROVENANCE.md`);
  if (!s.source?.repo || !s.fetched) out.push(`${at}: no source or date`);
  for (const f of s.files ?? []) {
    if (f.upstream && f.upstream !== f.sha256
      && !(s.removed ?? []).some((r) => r.file === f.path)) {
      out.push(`${at}: ${f.path} differs from the source, with no removal `
        + 'recorded');
    }
  }
}

function onDisk(root, s, out) {
  const dir = path.join(root, EXT_DIR, s.name);
  const listed = new Map((s.files ?? []).map((f) => [f.path, f]));
  if (!fs.existsSync(path.join(dir, 'SKILL.md'))) {
    out.push(`${EXT_DIR}/${s.name}: no SKILL.md`);
  }
  for (const rel of filesUnder(dir)) {
    const at = `${EXT_DIR}/${s.name}/${rel}`;
    if (!listed.has(rel)) out.push(`${at}: not listed in ${DATA_FILE}`);
    else if (sha256(fs.readFileSync(path.join(dir, rel)))
      !== listed.get(rel).sha256) out.push(`${at}: content differs from the`
      + ' recorded hash');
  }
  for (const rel of listed.keys()) {
    if (!fs.existsSync(path.join(dir, rel))) {
      out.push(`${EXT_DIR}/${s.name}/${rel}: listed but not on disk`);
    }
  }
  return new Set(listed.keys());
}

// The first denied pattern on each line of each file: "file:line: why".
export function scan(root, name, deny) {
  const dir = path.join(root, EXT_DIR, name);
  const out = [];
  for (const rel of filesUnder(dir)) {
    if (rel === 'PROVENANCE.md') continue; // it describes what was removed
    const lines = fs.readFileSync(path.join(dir, rel), 'utf8').split('\n');
    lines.forEach((line, i) => {
      const hit = deny.find((p) => p.re.test(line));
      if (hit) out.push(`${EXT_DIR}/${name}/${rel}:${i + 1}: ${hit.why}`);
    });
  }
  return out;
}

// Problems in the whole tree; [] when it matches the data.
export function problems(root, agentIds = null) {
  const out = [];
  let skills;
  let deny;
  try {
    skills = loadExternal(root);
    deny = loadDeny(root);
  } catch (err) {
    return [`cannot read the external skills data: ${err.message}`];
  }
  const names = new Set(skills.map((s) => s.name));
  const base = path.join(root, EXT_DIR);
  const dirs = !fs.existsSync(base) ? []
    : fs.readdirSync(base, { withFileTypes: true })
      .filter((e) => e.isDirectory()).map((e) => e.name);
  for (const d of dirs) {
    if (!names.has(d)) out.push(`${EXT_DIR}/${d}: not in ${DATA_FILE}`);
  }
  for (const s of skills) {
    shape(s, out);
    if (!dirs.includes(s.name)) {
      out.push(`${EXT_DIR}/${s.name}: listed but not on disk`);
      continue;
    }
    provenance(s, onDisk(root, s, out), out);
    out.push(...scan(root, s.name, deny));
    for (const a of s.agents ?? []) {
      if (agentIds && !agentIds.includes(a)) {
        out.push(`${DATA_FILE}: ${s.name}: "${a}" is not an agent`);
      }
    }
  }
  return out;
}

// Rewrites the hashes of one skill from what is on disk; keeps what the
// data says of the source. A file new to the data has no upstream hash.
export function rehash(root, name) {
  const data = read(root, DATA_FILE);
  const s = data.skills.find((x) => x.name === name);
  if (!s) throw new Error(`${name} is not in ${DATA_FILE}`);
  const dir = path.join(root, EXT_DIR, name);
  const old = new Map(s.files.map((f) => [f.path, f]));
  s.files = filesUnder(dir).map((rel) => ({
    ...(old.get(rel) ?? { path: rel }),
    sha256: sha256(fs.readFileSync(path.join(dir, rel))),
  }));
  fs.writeFileSync(path.join(root, DATA_FILE), formatData(data));
  return s.files.length;
}
