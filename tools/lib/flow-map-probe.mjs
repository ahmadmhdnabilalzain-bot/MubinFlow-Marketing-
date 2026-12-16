// A probe names the code that does one thing 4lm, 4lo or 4lu asks for
// (LEDGER 4ln): a file and an exported name, or a lifecycle row key,
// and the test file that proves it. The checker below reads the
// repository and says what is missing; nothing is taken on trust.
import fs from 'node:fs';
import path from 'node:path';

const read = (root, f) => {
  const p = path.join(root, f);
  return fs.existsSync(p) && fs.statSync(p).isFile()
    ? fs.readFileSync(p, 'utf8') : null;
};

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Does the file text export this name (function, const, class, type,
 * interface, enum, or a name in an export list)? */
export function exportsName(text, name) {
  const n = esc(name);
  const decl = new RegExp('export\\s+(declare\\s+)?(async\\s+)?'
    + `(function\\*?|const|let|class|type|interface|enum)\\s+${n}\\b`);
  const list = new RegExp(`export\\s*(type\\s*)?\\{[^}]*\\b${n}\\b`
    + '[^}]*\\}');
  return decl.test(text) || list.test(text);
}

/** What a probe names, for words: the file and name or row key. */
export function probeLabel(p) {
  return p.row ? `row ${p.row} ${p.key} ${p.value}`
    : p.pack ? `pack skills/${p.pack}` : `${p.file} ${p.fn}`;
}

function testProblems(root, p, needle) {
  if (!p.test) return [`${probeLabel(p)}: names no test file`];
  const t = read(root, p.test);
  if (t === null) return [`${probeLabel(p)}: test file ${p.test} is missing`];
  if (!t.includes(needle)) return [`${probeLabel(p)}: test file ${p.test} `
    + `does not name ${needle}`];
  return [];
}

function rowProblems(p, life) {
  const row = life?.[p.row];
  if (!row) return [`${probeLabel(p)}: no lifecycle row ${p.row}`];
  const v = row[p.key];
  const held = Array.isArray(v) ? v.includes(p.value) : v === p.value;
  return held ? [] : [`${probeLabel(p)}: row ${p.row} does not hold it`];
}

/** Why a probe fails: [] when the code it names exists and a test
 * file names it. `life` is the lifecycle rows by artifact id. */
export function probeProblems(root, p, life) {
  if (p.row) return [...rowProblems(p, life),
    ...testProblems(root, p, p.value)];
  if (p.pack) {
    const dir = path.join(root, 'skills', p.pack);
    return [...(fs.existsSync(dir) ? [] : [`${probeLabel(p)}: not built`]),
      ...testProblems(root, p, p.pack)];
  }
  const text = read(root, p.file);
  if (text === null) return [`${probeLabel(p)}: file ${p.file} is missing`];
  const out = exportsName(text, p.fn) ? []
    : [`${probeLabel(p)}: ${p.file} does not export ${p.fn}`];
  return [...out, ...testProblems(root, p, p.fn)];
}

/** A requirement with its probes checked: proven only when it has
 * probes and none fails. The gap is the ledger wording, or the
 * failing probes. A soft requirement names code still being built
 * elsewhere: its failing probes are a gap, not a problem. */
export function requirementInfo(root, r, life) {
  const probes = (r.probes ?? []).map((p) => ({
    ...p, label: probeLabel(p), problems: probeProblems(root, p, life) }));
  const bad = probes.flatMap((p) => p.problems);
  const proven = probes.length > 0 && bad.length === 0;
  const out = { id: r.id, ledger: r.ledger, text: r.text, proven,
    ...(r.soft ? { soft: true } : {}), probes };
  if (!proven) out.gap = probes.length === 0 ? r.gap
    : `${r.text}: ${bad.join('; ')}`;
  return out;
}
