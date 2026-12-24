#!/usr/bin/env node
// Measures the roads to the right passage in the top five, over the 20
// questions and the 20 unseen ones: score, tokens, seconds. Real model
// calls (Claude Sonnet on the plan's own sign-in), replies kept in
// .cache/roads so a run is not paid for twice.
//   node tools/meaning-roads.mjs [--write]
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { spawnClaude } from './lib/claude-spawn.mjs';
import { denseKit } from './lib/hybrid.mjs';
import { meaningSet } from './lib/meaning-set.mjs';
import { PHRASE_SYSTEM, arrayIn, pick, wideNet } from './lib/meaning-pick.mjs';
import { ctxFor, filterFor, indexOf, loadCorpus }
  from './lib/retrieval-set.mjs';
import { passes } from './lib/knowledge-meta.mjs';
import { agenticSearch } from './lib/search-loop.mjs';

const CACHE = '.cache/roads';
const ARGS = ['-p', '--output-format', 'json', '--model', 'sonnet',
  '--tools', ''];

function call(system, prompt) {
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const p = spawnClaude([...ARGS, '--system-prompt', system]);
    let out = '';
    p.stdout.on('data', (d) => { out += d; });
    p.on('error', reject);
    p.on('close', () => {
      let r;
      try { r = JSON.parse(out); } catch { r = { is_error: true }; }
      if (r.is_error !== false) return reject(new Error(out.slice(0, 200)));
      const u = r.usage;
      resolve({ text: r.result, seconds: (Date.now() - t0) / 1000,
        tokens: u.input_tokens + u.output_tokens
          + u.cache_creation_input_tokens + u.cache_read_input_tokens });
    });
    p.stdin.end(prompt);
  });
}

/** One kept call; `spent` gathers its tokens and seconds. */
async function ask(spent, system, prompt) {
  const key = createHash('sha256').update(system + prompt).digest('hex');
  const file = `${CACHE}/${key.slice(0, 24)}.json`;
  const got = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8'))
    : await call(system, prompt);
  fs.writeFileSync(file, JSON.stringify(got));
  spent.tokens += got.tokens;
  spent.seconds += got.seconds;
  return got.text;
}

const docs = loadCorpus();
const bm = indexOf(docs, { label: true });
const kit = denseKit(process.cwd());
const sets = { first: meaningSet(docs),
  unseen: meaningSet(docs, 'evals/retrieval/meaning-unseen.json') };
const all = [...sets.first, ...sets.unseen];
const roads = new Map();
const hit = (q, hits) => hits.slice(0, 5).some((h) => q.expect.includes(
  h.doc.id));

function note(name, q, ok, spent = { tokens: 0, seconds: 0 }, extra = 0) {
  const r = roads.get(name) ?? roads.set(name, { found: new Set(), tokens: 0,
    seconds: 0 }).get(name);
  if (ok) r.found.add(q);
  r.tokens += spent.tokens;
  r.seconds += spent.seconds + extra;
}

const top = new Map();
const judge = { today: 0, best: 0, both: 0, control: 0 };
const inFiles = new Map();
const FILES_SYSTEM = 'You are given a numbered index of handbook files and '
  + 'several questions. For each question choose the 5 files most likely to '
  + 'answer it, by meaning. Reply with one JSON object and nothing else: '
  + 'question id to array of file numbers.';
const JUDGE_SYSTEM = 'You are a strict judge. Say whether at least one of '
  + 'the passages gives a working answer to the question, not merely the '
  + 'same topic. Reply yes or no, one word.';
const since = (t) => (Date.now() - t) / 1000;

// the phrasings and the picks wait on the model, so they run side by side
async function inTurns(list, n, run) {
  const queue = [...list];
  await Promise.all(Array.from({ length: n }, async () => {
    for (let q = queue.shift(); q; q = queue.shift()) await run(q);
  }));
}

fs.mkdirSync(CACHE, { recursive: true });
const phrased = new Map();
await inTurns(all, 6, async (q) => {
  const spent = { tokens: 0, seconds: 0 };
  const list = arrayIn(await ask(spent, PHRASE_SYSTEM, q.q));
  phrased.set(q.id, { list, spent });
});

const nets = new Map();
const cache = new Map();
for (const q of all) {
  const keep = (d) => passes(d.meta, filterFor(q));
  const o = { docs, bm, keep, kit, cache };
  let t = Date.now();
  const plain = await agenticSearch(q.q, { ...o, ctx: ctxFor(q) });
  note('search today', q.id, hit(q, plain.hits), undefined, since(t));
  t = Date.now();
  const { list, spent } = phrased.get(q.id);
  const wide = await wideNet(q.q, list, o);
  note('phrasings, fused', q.id, hit(q, wide), spent, since(t));
  nets.set(q.id, { plain: plain.hits, wide, seconds: since(t) });
}

await inTurns(all, 6, async (q) => {
  const n = nets.get(q.id);
  const a = { tokens: 0, seconds: 0 };
  const one = await pick(q.q, n.plain, (s, p) => ask(a, s, p));
  note('today + reader picks', q.id, hit(q, one), a);
  const b = { ...phrased.get(q.id).spent };
  const two = await pick(q.q, n.wide, (s, p) => ask(b, s, p));
  note('phrasings + wide index read', q.id, hit(q, two), b, n.seconds);
  top.set(q.id, { today: n.plain.slice(0, 5), best: two.slice(0, 5),
    wide: n.wide, two, spent: b });
});

await fileIndexRoad();
await bothRoad();
await judged();

// the whole one-line-per-file index of a service, read once for all of
// that service's questions; a right file counts, which is more lenient
async function fileIndexRoad() {
  const by = Map.groupBy(all, (q) => q.service);
  for (const [service, qs] of by) {
    const files = new Map();
    for (const d of docs) {
      if (!passes(d.meta, filterFor(qs[0])) || files.has(d.path)) continue;
      files.set(d.path, d.headPath?.[0] ?? d.heading);
    }
    const paths = [...files.keys()];
    const spent = { tokens: 0, seconds: 0 };
    const reply = await ask(spent, FILES_SYSTEM, `Index:\n${paths.map((p, i) =>
      `${i + 1} ${p}: ${files.get(p)}`).join('\n')}\n\nQuestions:\n${
      qs.map((q) => `${q.id}: ${q.q}`).join('\n')}`);
    const chosen = JSON.parse(/\{[\s\S]*\}/.exec(reply)[0]);
    qs.forEach((q, i) => {
      const got = (chosen[q.id] ?? []).slice(0, 5).map((n) => paths[n - 1]);
      inFiles.set(q.id, got);
      const ok = got.some((p) => q.expect.some((id) => id.startsWith(`${p}#`)));
      note('full file index read (by file)', q.id, ok,
        i ? { tokens: 0, seconds: 0 } : spent);
    });
  }
}

// the two together: the wide read's ten and the chosen files' passages,
// read again with more of each passage
async function bothRoad() {
  await inTurns(all, 6, async (q) => {
    const { wide, two, spent } = top.get(q.id);
    const paths = inFiles.get(q.id);
    const extra = paths.flatMap((p) => {
      const near = wide.filter((h) => h.doc.path === p);
      const rest = docs.filter((d) => d.path === p
        && !near.some((h) => h.doc.id === d.id)).map((doc) => ({ doc }));
      return [...near, ...rest].slice(0, 8);
    });
    const union = [...two.slice(0, 10)];
    for (const h of extra) {
      if (!union.some((u) => u.doc.id === h.doc.id)) union.push(h);
    }
    const t = { ...spent };
    const last = await pick(q.q, union, (s, p) => ask(t, s, p), 250);
    note('both together, read again', q.id, hit(q, last), t);
    top.get(q.id).both = last.slice(0, 5);
  });
}

// a second measure beside the fixed key: does any of the five answer it?
async function judged() {
  // the control: each question with another question's five
  await inTurns(all, 6, async (q) => {
    const other = all[(all.indexOf(q) + 7) % all.length];
    if (await yes(q, top.get(other.id).best)) judge.control++;
  });
  await inTurns(all, 6, async (q) => {
    const t = top.get(q.id);
    for (const [name, hits] of Object.entries({ today: t.today, best: t.best,
      both: t.both })) {
      if (await yes(q, hits)) judge[name]++;
    }
  });
}

async function yes(q, hits) {
  const shown = hits.map((h, i) => `[${i + 1}] ${h.doc.path}\n${
    h.doc.text.slice(0, 900)}`).join('\n\n');
  return /^\W*yes/i.test(await ask({ tokens: 0, seconds: 0 }, JUDGE_SYSTEM,
    `Question: ${q.q}\n\n${shown}`));
}

const count = (r, set) => set.filter((q) => r.found.has(q.id)).length;
const rows = [...roads].map(([name, r]) => `| ${name} | ${
  count(r, sets.first)} | ${count(r, sets.unseen)} | ${
  (100 * r.found.size / all.length).toFixed(0)}% | ${
  Math.round(r.tokens / all.length)} | ${
  (r.seconds / all.length).toFixed(1)} |`);
const misses = (name) => all.filter((q) => !roads.get(name).found.has(q.id))
  .map((q) => q.id).join(' ');
/** Words wrapped at 78 characters. */
const wrap = (words, indent = '') => words.split(' ').reduce((out, w) => {
  const line = out.at(-1);
  if (line && `${line} ${w}`.length <= 78) out[out.length - 1] += ` ${w}`;
  else out.push(out.length ? indent + w : w);
  return out;
}, []).join('\n');

const text = ['# Roads to the right passage: measured', '',
  'Made by `node tools/meaning-roads.mjs --write`; real Sonnet calls.',
  'Right answer in the top five; tokens and seconds are per question, for',
  'a bare call (through the knowledge door a call is heavier: see',
  'meaning-live.md). The key was fixed before any run and names particular',
  'sections, so the second measure below is given beside it. The file index',
  'road counts a right file, which is more lenient than the other rows.', '',
  '| road | of 20 | of 20 unseen | all | tokens | seconds |',
  '|---|---|---|---|---|---|', ...rows, '', 'Missed:', '',
  wrap('Second measure, a separate strict reader saying whether any of the '
    + `five answers the question: search today ${judge.today} of ${
      all.length}; phrasings + wide index read ${judge.best}; both together `
    + `${judge.both}. Control, another question's five: ${judge.control}.`),
  '',
  ...[...roads.keys()].map((n) => `- ${n}:\n  ${wrap(misses(n), '  ')}`),
  ''].join('\n');
console.log(text);
if (process.argv.includes('--write')) {
  fs.writeFileSync('docs/verification/meaning-roads.md', text);
}
process.exit(0);
