// Every skills page on main and gone now, with the commit that removed it
// and why. node tools/page-floors.mjs  writes docs/verification/page-floors*
// Needs full history. A page without a reason stops the run.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { MAIN } from './exam-floors.mjs';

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
    `${DIR}/page-floor-reasons.json`, 'utf8'));
  const moved = moves();
  const by = deleters();
  const to = steps();
  return gonePages().map((file) => {
    const pack = file.split('/')[1];
    const move = moved.get(file);
    // under half alike is a guess: the lead confirms it
    if (move) return { file, pack,
      tier: move.alike < 50 ? 'confirm' : 'moved',
      why: `moved or merged: ${short(move.to)} (${move.alike}% alike)` };
    const { commit, last } = removal(file, by, to);
    if (last !== file && fs.existsSync(last)) {
      return { file, pack, tier: 'moved', why: `moved: ${short(last)}` };
    }
    const r = reasons[commit];
    if (!r) throw new Error(`no reason: ${file} ${commit}`);
    const agent = fs.existsSync(`skills/${pack}`) ? '' : 'agent gone; ';
    return { file, pack, tier: r[0],
      why: `${agent}${r.slice(1).join(' ')} (${commit})` };
  });
}

async function write() {
  const { parts, section, wrap } = await import('./lib/floors-doc.mjs');
  const rows = reasoned();
  const names = (list) => [...new Set(list.map((r) => r.pack))].sort()
    .map((pack) => {
      const mine = list.filter((r) => r.pack === pack);
      return section(`${pack}: ${mine.length}`, mine.map((r) => ({
        id: short(r.file).split('/').slice(1).join('/'), why: r.why })));
    });
  const confirm = rows.filter((r) => r.tier === 'confirm');
  const kept = rows.filter((r) => r.tier !== 'confirm');
  const emit = (stem, title, list) => parts(names(list)).map((text, i) => {
    fs.writeFileSync(`${DIR}/${stem}-${i + 1}.md`,
      `# ${title}, part ${i + 1}\n\n${text}`);
    return `${stem}-${i + 1}.md`;
  });
  const first = emit('page-floors-confirm', 'Pages for the lead to confirm',
    confirm);
  const rest = emit('page-floors', 'Pages gone by an owner order or moved',
    kept);
  const gonePacks = rows.filter((r) => !fs.existsSync(`skills/${r.pack}`));
  fs.writeFileSync(`${DIR}/page-floors.md`, `# Knowledge pages gone since main

Made by \`node tools/page-floors.mjs\` against commit ${MAIN}; reasons by
removing commit are in \`page-floor-reasons.json\`.

- Pages on main and not here: ${rows.length}.
- From agents that left or were renamed: ${gonePacks.length}.
- Moved or renamed: ${rows.filter((r) => r.tier === 'moved').length}.
- To confirm, no owner order quoted: ${confirm.length}.

${wrap(`Read first: ${first.join(', ')}.`)}
${wrap(`Then: ${rest.join(', ')}.`)}
`);
  console.log(rows.length, 'gone,', confirm.length, 'to confirm');
}
if (process.argv[1]?.endsWith('page-floors.mjs')) await write();
