// Every exam file under main's count: each question gone, and why.
// node tools/exam-floors.mjs         writes docs/verification/exam-floors*.md
// A question without a reason stops the run, and so does a reason that
// matches no gone question.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

export const MAIN = '918e661a94';
const git = (a) => execFileSync('git', a, { encoding: 'utf8',
  maxBuffer: 3e8, stdio: ['pipe', 'pipe', 'ignore'] });
const blocks = (t) => t.split(/^### /m).slice(1).map((b) => b.trim());
const HEAD = new RegExp('^(?:[A-Za-z0-9]+-)?[A-Z]{0,3}\\d+[a-z]?[.:]?\\s*'
  + '(\\((?:basic|core|expert|selection)\\))?');
const KEY = new RegExp('^(?:- )?(?:\\*\\*)?(?:expected|key|answer)\\b|'
  + '^(?:- )?(?:file|kind):? ', 'im');
export const idOf = (b) => b.split(/[\s(]/)[0].replace(/\.$/, '');
export const textOf = (b) => {
  const [first, ...more] = b.split('\n');
  const body = `${first.replace(HEAD, '')}\n${more.join('\n')}`
    .replace(/^\s*(?:- )?level: *\w+[.,]? *(?:selection[.:] *)?/gim, '');
  return (body.split(KEY)[0].toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .join(' ');
};
const refsOf = (b) => [...new Set((b.match(/[\w./-]+\.md\b/g) ?? [])
  .map((r) => r.replace(/^(\.\.?\/)+/, '')))];

function now() {
  const have = new Set();
  for (const f of git(['ls-files', 'evals']).split('\n')) {
    if (!f.endsWith('.md') || !fs.existsSync(f)) continue;
    for (const b of blocks(fs.readFileSync(f, 'utf8'))) {
      have.add(`${f.split('/')[1]}|${textOf(b)}`);
    }
  }
  return have;
}

export function why(file, block, reasons, pages) {
  const pack = file.split('/')[1];
  const given = reasons[`${file} ${idOf(block)}`];
  if (given) return given;
  if (!fs.existsSync(`skills/${pack}`)) return `the ${pack} agent left`;
  const refs = refsOf(block);
  const live = (r) => pages.some((p) => p === r
    || (p.startsWith(`skills/${pack}/`) && p.endsWith(`/${r.split('/')
      .pop()}`)));
  if (refs.length && !refs.some(live)) {
    return `page left: ${refs.map((r) => r.split('/').pop()).join(', ')}`;
  }
  return null;
}

export function lost(reasons) {
  const have = now();
  const pages = git(['ls-files', 'skills', 'docs', 'org']).split('\n')
    .filter((p) => fs.existsSync(p));
  return git(['ls-tree', '-r', '--name-only', MAIN, 'evals']).split('\n')
    .filter((f) => /questions[^/]*\.md$/.test(f)).flatMap((f) => {
      const main = blocks(git(['show', `${MAIN}:${f}`]));
      const count = fs.existsSync(f)
        ? blocks(fs.readFileSync(f, 'utf8')).length : 0;
      if (count >= main.length) return [];
      const gone = main.filter((b) => !have.has(
        `${f.split('/')[1]}|${textOf(b)}`))
        .map((b) => ({ id: idOf(b), why: why(f, b, reasons, pages) }));
      return [{ file: f, main: main.length, now: count, gone }];
    });
}

/** [{ why: [..wrapped], ids: ['file id id', ..] }] to { 'file id': why }. */
export function readReasons() {
  const rows = JSON.parse(fs.readFileSync(
    'docs/verification/exam-floor-reasons.json', 'utf8'));
  return Object.fromEntries(rows.flatMap((r) => r.ids.flatMap((line) => {
    const [file, ...ids] = line.split(' ');
    return ids.map((id) => [`${file} ${id}`, r.why.join(' ')]);
  })));
}

/** Scenario and rubric files with fewer headings than main, each gone
 * heading with its reason (the same reasons file, key 'file label'). */
export function lowered(reasons) {
  const heads = (t) => t.split('\n').filter((l) => /^##+ /.test(l))
    .map((l) => l.replace(/^#+ /, ''));
  return git(['ls-tree', '-r', '--name-only', MAIN, 'evals']).split('\n')
    .filter((f) => /(scenarios|rubric)[^/]*\.md$/.test(f) && fs.existsSync(f))
    .flatMap((f) => {
      const main = heads(git(['show', `${MAIN}:${f}`]));
      const now = heads(fs.readFileSync(f, 'utf8'));
      if (now.length >= main.length) return [];
      const gone = main.filter((h) => !now.includes(h)).map((h) => {
        const id = h.replace(/^Scenario:? /, '').split(/[:(]/)[0].trim()
          .replace(/ /g, '_').slice(0, 40);
        return { id, why: reasons[`${f} ${id}`]
          ?? reasons[`${f.split('/')[1]} ${id}`] ?? null };
      });
      return [{ file: f, main: main.length, now: now.length, gone }];
    });
}

/** Reason keys that no gone question or heading asks for. */
export function dead(reasons, rows, cases) {
  const used = new Set();
  for (const r of rows) {
    for (const g of r.gone) used.add(`${r.file} ${g.id}`);
  }
  for (const c of cases) {
    for (const g of c.gone) {
      used.add(`${c.file} ${g.id}`).add(`${c.file.split('/')[1]} ${g.id}`);
    }
  }
  return Object.keys(reasons).filter((k) => !used.has(k));
}

/** Each row's title and entries as the report writes them. */
export function printed(rows, { unnamed, unnamedWhy }) {
  const seen = new Map();
  return rows.map((r) => {
    const pack = r.file.split('/')[1];
    const n = (seen.get(pack) ?? 0) + 1;
    seen.set(pack, n);
    const path = r.file.replace(/^evals\/|\.md$/g, '');
    return { title: `${unnamed(path, n)}: ${r.main} to ${r.now}`,
      gone: r.gone.map((g) => ({ id: unnamed(g.id, n),
        why: unnamedWhy(g.why, pack, n) })) };
  });
}

async function write() {
  const doc = await import('./lib/floors-doc.mjs');
  const { section, parts, UNNAMED } = doc;
  const reasons = readReasons();
  const rows = lost(reasons);
  const cases = lowered(reasons);
  const bare = [...rows, ...cases].flatMap((r) => r.gone.filter((g) => !g.why)
    .map((g) => `${r.file} ${g.id}`));
  if (bare.length) throw new Error(`no reason:\n${bare.join('\n')}`);
  const idle = dead(reasons, rows, cases);
  if (idle.length) throw new Error(`dead reason:\n${idle.join('\n')}`);
  const dir = 'docs/verification';
  const made = parts(printed([...rows, ...cases], doc)
    .map((r) => section(r.title, r.gone)));
  made.forEach((text, i) => fs.writeFileSync(
    `${dir}/exam-floors-${i + 1}.md`,
    `# Exam floors: questions gone, part ${i + 1}\n\n${UNNAMED}\n\n${
      text}`));
  const total = (k) => rows.reduce((n, r) => n + k(r), 0);
  fs.writeFileSync(`${dir}/exam-floors.md`, `# Exam floors after the five
services

Questions are counted by their headings against main, commit ${MAIN}.
Made by \`node tools/exam-floors.mjs\`; reasons given by hand are in
\`exam-floor-reasons.json\`.

- Exam files under main's count: ${rows.length}.
- Questions they had on main: ${total((r) => r.main)}; now: ${
  total((r) => r.now)}.
- Questions of main not now asked word for word: ${total((r) => r.gone
    .length)}.
- Scenario and rubric files lowered: ${cases.length}.
- Each entry has its reason, in parts 1 to ${made.length}.
`);
  console.log(rows.length, 'files', made.length, 'parts');
}
if (process.argv[1]?.endsWith('exam-floors.mjs')) await write();
