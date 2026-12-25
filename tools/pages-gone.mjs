// Every skills page on main and gone now, with the commit that removed it
// and why. node tools/pages-gone.mjs  writes docs/verification/pages-gone*
// Needs full history. A page without a reason stops the run.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { MAIN } from './exam-floors.mjs';
import { unnamed, unnamedWhy } from './lib/floors-doc.mjs';

const DIR = 'docs/verification';
const git = (a) => execFileSync('git', a, { encoding: 'utf8',
  maxBuffer: 3e8 }).split('\n').filter(Boolean);
const md = (files) => files.filter((f) => f.endsWith('.md'));

export function gonePages() {
  const now = new Set(md(git(['ls-files', 'skills'])));
  return md(git(['ls-tree', '-r', '--name-only', MAIN, 'skills']))
    .filter((f) => !now.has(f));
}

const moves = () => new Map(git(['diff', '-M30', '--diff-filter=R',
  '--name-status', MAIN, 'HEAD', '--', 'skills'])
  .map((l) => l.split('\t')).map(([score, from, to]) =>
    [from, { to, alike: Number(score.slice(1)) }]));

function deleters() {
  const by = new Map();
  // second pass: pages a merge removed by hand (gone from both parents)
  for (const merges of [['--no-merges'], ['--merges', '-c']]) {
    let commit;
    for (const l of git(['log', '--full-history', ...merges,
      '--diff-filter=D', '--no-renames', '--format=@%H', '--name-only',
      `${MAIN}..HEAD`, '--', 'skills'])) {
      if (l.startsWith('@')) commit = l.slice(1, 11);
      else if (!by.has(l)) by.set(l, commit);
    }
  }
  return by;
}

/** commit + old path to the new path, for renames made on the way. */
function steps() {
  const to = new Map();
  let commit;
  for (const l of git(['log', '--full-history', '--no-merges', '-M30',
    '--diff-filter=R', '--name-status', '--format=@%H', `${MAIN}..HEAD`,
    '--', 'skills'])) {
    if (l.startsWith('@')) commit = l.slice(1, 11);
    else to.set(`${commit} ${l.split('\t')[1]}`, l.split('\t')[2]);
  }
  return to;
}

/** Follows a page through renames to the commit that really removed it. */
function removal(file, by, to, seen = new Set([file])) {
  const commit = by.get(file);
  const next = to.get(`${commit} ${file}`);
  if (!next || seen.has(next)) return { commit, last: file };
  seen.add(next);
  return removal(next, by, to, seen);
}

const short = (f) => f.replace(/^skills\//, '').replace(/\.md$/, '');

export function reasoned() {
  const reasons = JSON.parse(fs.readFileSync(
    `${DIR}/pages-gone-reasons.json`, 'utf8'));
  const moved = moves();
  const by = deleters();
  const to = steps();
  const seen = new Map();
  return gonePages().map((file) => {
    const pack = file.split('/')[1];
    const n = (seen.get(pack) ?? 0) + 1;
    seen.set(pack, n);
    const move = moved.get(file);
    // paired by content (git's rename detection)
    if (move) return { file, pack, n, tier: 'moved',
      why: `moved or renamed: ${unnamed(short(move.to), n)} (${
        move.alike}% alike)` };
    const { commit, last } = removal(file, by, to);
    if (last !== file && fs.existsSync(last)) {
      const why = `moved or renamed: ${unnamed(short(last), n)}`;
      return { file, pack, n, tier: 'moved', why };
    }
    const r = reasons[commit];
    if (!r) throw new Error(`no reason: ${file} ${commit}`);
    const agent = fs.existsSync(`skills/${pack}`) ? ''
      : `gone with its agent (${pack}); `;
    return { file, pack, n, tier: r[0], why: unnamedWhy(
      `${agent}${r.slice(1).join(' ')} (${commit})`, pack, n) };
  });
}

async function write() {
  const { parts, section, wrap, UNNAMED } = await import(
    './lib/floors-doc.mjs');
  const rows = reasoned();
  const names = (list) => [...new Set(list.map((r) => r.pack))].sort()
    .map((pack) => {
      const mine = list.filter((r) => r.pack === pack);
      return section(`${unnamed(pack)}: ${mine.length}`, mine.map((r) => ({
        id: unnamed(short(r.file).split('/').slice(1).join('/'), r.n),
        why: r.why })));
    });
  const ask = rows.filter((r) => r.tier === 'ask');
  const emit = (stem, title, list) => parts(names(list)).map((text, i) => {
    fs.writeFileSync(`${DIR}/${stem}-${i + 1}.md`,
      `# ${title}, part ${i + 1}\n\n${UNNAMED}\n\n${text}`);
    return `${stem}-${i + 1}.md`;
  });
  const first = emit('pages-gone-ask', 'Pages the lead must rule on', ask);
  const rest = emit('pages-gone-list', 'Pages gone, with why',
    rows.filter((r) => r.tier !== 'ask'));
  const toRule = first.length
    ? `${wrap(`To rule on: ${first.join(', ')}.`)}\n` : '';
  const left = new Set(rows.map((r) => r.pack)
    .filter((p) => !fs.existsSync(`skills/${p}`)));
  fs.writeFileSync(`${DIR}/pages-gone.md`, `# Knowledge pages gone since main

Made by \`node tools/pages-gone.mjs\` against commit ${MAIN}; reasons by
removing commit are in \`pages-gone-reasons.json\`.

- Pages on main and not here: ${rows.length}.
- Moved or renamed: ${rows.filter((r) => r.tier === 'moved').length}.
- Agent folders gone or renamed: ${left.size}.
- For the lead to rule on: ${ask.length}.

The lead's rulings: \`pages-gone-rulings.md\`.
${toRule}${wrap(`Pages: ${rest.join(', ')}.`)}
`);
  console.log(rows.length, 'gone,', ask.length, 'to ask');
}
if (process.argv[1]?.endsWith('pages-gone.mjs')) await write();
