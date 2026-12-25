// A coded mend of the floor guidelines (LEDGER 4lc, 5bg): an audit mend
// of a study file or a guideline line without a paid run. Every change is
// named (old and new words), follows a settled answer quoted from
// org/settled, passes the same validators as a run, restamps the study
// hash and is recorded in the twin. All or nothing.
//
// The mend file: { "settled": "words from org/settled",
//   "study": [{ "file", "line", "old", "new" }],
//   "guidelines": [{ "id", "old", "new" }] }
// `settled`, and a guideline's `old` and `new`, may be a list of lines.
import fs from 'node:fs';
import path from 'node:path';

const flat = (s) => String(s).replace(/\s+/g, ' ').trim();

/** Lines of at most `width` characters, as the twin keeps text. */
function wrapped(text, width = 60) {
  const out = [''];
  for (const w of flat(text).split(' ')) {
    const last = out.at(-1);
    if (last && last.length + 1 + w.length > width) out.push(w);
    else out[out.length - 1] = last ? `${last} ${w}` : w;
  }
  return out;
}

function settledOrThrow(root, settled) {
  if (!flat(settled ?? '')) throw new Error('mend: no settled answer named');
  const dir = path.join(root, 'org/settled');
  const found = fs.readdirSync(dir).filter((f) => f.endsWith('.md'))
    .some((f) => flat(fs.readFileSync(path.join(dir, f), 'utf8'))
      .includes(flat(settled)));
  if (!found) throw new Error(`mend: "${flat(settled)}" is not in `
    + 'org/settled');
}

function swap(text, c, where) {
  if (!c.old || typeof c.new !== 'string' || !text.includes(c.old)) {
    throw new Error(`mend: "${c.old}" is not ${where}`);
  }
  return text.replace(c.old, () => c.new);
}

/** The study files with their changes, in memory. */
function studyMends(root, study, changes) {
  const known = new Set(study.files.map((f) => f.path));
  const files = new Map();
  for (const c of changes) {
    const rel = path.posix.relative(study.dir, c.file ?? '');
    if (!known.has(rel)) {
      throw new Error(`mend: ${c.file} is not a floor study file`);
    }
    const lines = files.get(c.file)
      ?? fs.readFileSync(path.join(root, c.file), 'utf8').split('\n');
    const at = c.line - 1;
    lines[at] = swap(lines[at] ?? '', c, `on line ${c.line} of ${c.file}`);
    if (lines[at].length > 80) {
      throw new Error(`mend: ${c.file}:${c.line} would pass 80 characters`);
    }
    files.set(c.file, lines);
  }
  return files;
}

function guidelineMends(set, changes) {
  const all = [...set.general, ...set.sectors.flatMap((s) => s.guidelines)];
  return changes.map((c) => {
    const g = all.find((x) => x.id === c.id);
    if (!g) throw new Error(`mend: no guideline ${c.id}`);
    g.sentence = swap(g.sentence, c, `in guideline ${c.id}`);
    return { at: c.id, old: wrapped(c.old), new: wrapped(c.new) };
  });
}

/** Long text in a mend file may be given as lines. */
const joined = (v) => (Array.isArray(v) ? v.join(' ') : v);
const spoken = (mend) => ({ ...mend, settled: joined(mend.settled),
  guidelines: (mend.guidelines ?? []).map((c) => ({ ...c,
    old: joined(c.old), new: joined(c.new) })) });

/** Applies one mend; `m` is the marketing package. Returns the files
 * written; throws, leaving every file as it was, on any fault. */
export function mendFloor(m, root, given, date) {
  const mend = spoken(given);
  settledOrThrow(root, mend.settled);
  // a stale set is refused here: a mend never launders another edit
  const set = m.marketingLoadFloorGuidelines(root);
  const study = { ...m.marketingReadFloorStudy(root),
    dir: m.MARKETING_FLOOR_DIR };
  const changes = mend.study ?? [];
  const files = studyMends(root, study, changes);
  const record = { date, settled: wrapped(mend.settled), changes: [
    ...changes.map((c) => ({ at: `${c.file}:${c.line}`,
      old: wrapped(c.old), new: wrapped(c.new) })),
    ...guidelineMends(set, mend.guidelines ?? [])] };
  if (record.changes.length === 0) throw new Error('mend: no change named');
  const before = [...files.keys()].map((f) => [f,
    fs.readFileSync(path.join(root, f), 'utf8')]);
  try {
    for (const [f, lines] of files) {
      fs.writeFileSync(path.join(root, f), lines.join('\n'));
    }
    const now = m.marketingReadFloorStudy(root);
    const next = m.MarketingFloorGuidelines.parse({ ...set,
      studyHash: now.hash, sites: now.sites.map(({ id, sector }) =>
        ({ id, sector })), mends: [...(set.mends ?? []), record] });
    return m.marketingWriteFloorGuidelines(root, next);
  } catch (e) {
    for (const [f, text] of before) fs.writeFileSync(path.join(root, f), text);
    throw e;
  }
}
