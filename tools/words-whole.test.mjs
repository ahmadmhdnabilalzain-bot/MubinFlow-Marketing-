// The owner (LEDGER 5dp): what a seat says is delivered as it is, and no
// seat is asked to be short. Every place in the packages that shortens a
// text or asks for one line fails here unless words-whole-allowed.json
// names it and says why it is not a seat's words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from '@babel/parser';

const ROOT = path.join(import.meta.dirname, '..');
const PACKAGES = ['arabic-gate', 'contract', 'domain-connect', 'engine',
  'host-prod', 'marketing', 'reader-panel', 'runner', 'worker-service'];
const ALLOWED = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'tools/words-whole-allowed.json'), 'utf8'));

// a text shortened: the marked cut, or a slice at a length for words
const CUT = new RegExp([
  '\\.(slice|substring)\\(0, ?([6-9]\\d|[1-9][\\d_]{2,}|n|max|most|room)\\)',
  '\\b(clip|cut)\\(\\w'].join('|'));
const SHORT = new RegExp(['one (short )?(line|sentence)', 'few (short )?'
  + '(lines|sentences|words)', 'short (reason|sentence|line|paragraph)',
  'keep it short', '\\bbriefly\\b', 'at most \\w+ short',
  '(at most|under) (\\d+|…) characters'].join('|'), 'i');

function* files(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* files(p);
    else if (/\.(tsx?|mjs)$/.test(e.name)) yield p;
  }
}

/** Every string a file holds, with `a + b` read as the one text it is. */
function strings(node, out = []) {
  if (!node || typeof node.type !== 'string') return out;
  const text = joined(node);
  if (text !== null) { out.push(text); return out; }
  for (const v of Object.values(node)) {
    for (const c of [v].flat()) strings(c, out);
  }
  return out;
}

function joined(n) {
  if (n.type === 'StringLiteral') return n.value;
  if (n.type === 'TemplateLiteral') {
    return n.quasis.map((q) => q.value.cooked).join('…');
  }
  if (n.type !== 'BinaryExpression' || n.operator !== '+') return null;
  const [l, r] = [joined(n.left), joined(n.right)];
  return l === null && r === null ? null : `${l ?? '…'}${r ?? '…'}`;
}

const sources = PACKAGES.flatMap((p) =>
  [...files(path.join(ROOT, 'packages', p, 'src'))])
  .map((f) => ({ file: path.relative(path.join(ROOT, 'packages'), f),
    text: fs.readFileSync(f, 'utf8') }));

const cuts = () => sources.flatMap(({ file, text }) => text.split('\n')
  .filter((l) => CUT.test(l) && !/^\s*(\/\/|\*|\/\*|import)/.test(l))
  .map((l) => ({ file, has: l.trim() })));

const asks = () => sources.flatMap(({ file, text }) => strings(parse(text,
  { sourceType: 'module', plugins: ['typescript', 'jsx'] }).program)
  .filter((s) => SHORT.test(s))
  .map((s) => ({ file, has: s })));

const open = (found, rows) => found.filter((f) => !rows.some((r) =>
  r.file === f.file && f.has.includes(r.has)))
  .map((f) => `${f.file}: ${f.has.slice(0, 90)}`);

test('nothing in the packages shortens a text a seat said', () =>
  assert.deepEqual(open(cuts(), ALLOWED.cuts), []));

// tools/ and apps/ are read the same way. A file already reasoned in
// words-whole-tools.json is not listed twice, and a printed line is a log.
const LOG = /console\.|\bsay\(|new Error|\bcut\((out|file|q|bytes|from)/;
const reasoned = new Set(JSON.parse(fs.readFileSync(path.join(ROOT,
  'tools/words-whole-tools.json'), 'utf8'))
  .flatMap((r) => r.files.map((f) => `tools/${f}`)));
const SKIPPED = /\.test\.|web-runtime|testkit|fixture|words-whole|limits-allow/;
const outside = () => ['tools', 'apps/web/src'].flatMap((d) =>
  [...files(path.join(ROOT, d))])
  .map((f) => path.relative(ROOT, f))
  .filter((f) => !SKIPPED.test(f)
    && !reasoned.has(f))
  .filter((f) => fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n')
    .some((l) => CUT.test(l) && !LOG.test(l)
      && !/^\s*(\/\/|\*|\/\*|import)/.test(l)));

test('tools and apps shorten no words; each file kept says why', () => {
  assert.ok([...files(path.join(ROOT, 'tools/lib'))]
    .some((f) => f.endsWith('.mjs')), 'the tools are read');
  const kept = ALLOWED.outside.flatMap((r) => r.files);
  const found = outside();
  assert.ok(ALLOWED.outside.every((r) => r.why.length > 20));
  assert.deepEqual(found.filter((f) => !kept.includes(f)), []);
  assert.deepEqual(kept.filter((f) => !found.includes(f)), [],
    'a row no line needs is deleted');
});

test('no ask in the packages tells a seat to be short', () =>
  assert.deepEqual(open(asks(), ALLOWED.asks), []));

test('no row of the allowed list is dead', () => {
  const dead = (found, rows) => rows.filter((r) => !found.some((f) =>
    r.file === f.file && f.has.includes(r.has)));
  assert.deepEqual([...dead(cuts(), ALLOWED.cuts),
    ...dead(asks(), ALLOWED.asks)], []);
});

// a shape that refuses a long answer limits it as surely as a cut does
const TIGHT = new RegExp('\\b(words|why|note|problem|fix|fault|because|'
  + 'known|heldBecause|reason|summary|clientNote|held|clearedBecause|'
  + 'english|span|error|held|notice|errorData|analysisWhy):'
  + ' z\\.string\\(\\).*\\.max\\([\\d_]+\\)');

test('no shape refuses a long answer a seat gives', () =>
  assert.deepEqual(sources.flatMap(({ file, text }) => text.split('\n')
    .filter((l) => TIGHT.test(l)).map((l) => `${file}: ${l.trim()}`)), []));

// a manager's ruling goes out on the ruling model (LEDGER 5dh): every
// place that defines how a ruling is asked for marks its call so
const ASKS_RULING = /\brule: async \(|\brule: \(\w+\) =>|await ask\("ruler"/;

test('every ruling asked for is marked as a ruling', () =>
  assert.deepEqual(sources.filter(({ text }) => ASKS_RULING.test(text)
    && !/marketingRuling\(|marketingAsRuling\(/.test(text)).map((
      s) => s.file), []));

// ...and every door a ruling can pass asks which model that call takes
const DOORS = ['runner/src/sdk-session.ts', 'runner/src/door-session.ts',
  'runner/src/council-member.ts',
  'host-prod/src/model-ask.ts'];

test('every model door takes the ruling model for a ruling', () =>
  assert.deepEqual(DOORS.filter((d) => !sources.find((s) => s.file === d)
    ?.text.includes('marketingModelNow(')), []));

// a shared label hides what nobody read: each cut that stays says who reads
test('each cut that stays has its own reason', () => {
  const whys = ALLOWED.cuts.map((r) => r.why);
  assert.deepEqual(whys.filter((w, i) => whys.indexOf(w) !== i), []);
});

test('a planted cut of a held reason is found', () => {
  const planted = 'rec.held[platform] = a.why.slice(0, 200);';
  assert.ok(CUT.test(planted));
  assert.equal(ALLOWED.cuts.some((r) => planted.includes(r.has)), false);
});

// 5dp, the intake chat: neither its code nor the packs it reads may ask
// it to shorten, sum up or cap what is said to or by the client. Kept
// out of this scan by the lead's ruling: declining what we do not sell
// in one sentence (five-services.ts, client-words.md).
const CHAT_ASKS = new RegExp(['short (turns?|questions|reflection)',
  'few short', 'about \\d+ sentences', '(in|with) one short sentence',
  'say (it|them) in one sentence',
  'in one (plain |short )?line', 'one plain line', 'one line of why',
  'name and one line', 'summari[sz]e ', 'briefly',
  'short\\s+sentences', '(at most|up to|no more than) (the )?\\d+ '
    + '(references|that|gaps|questions|points)', '\\(at most \\d+\\)'
].join('|'), 'i');
const CHAT_CODE = ['runner/src/intake-stages.ts',
  'runner/src/intake-agents.ts', 'runner/src/intake-watch.ts',
  'runner/src/positioning-seat.ts',
  'runner/src/intake-browse-seat.ts',
  'marketing/src/marketing/services/intake-chat-fields.ts',
  'marketing/src/marketing/services/intake-chat-scope.ts'];
const PACK = 'skills/client-onboarding/';
const CHAT_PACK = ['SKILL.md', 'library/discovery/index.md',
  'library/discovery/new-site.md', 'library/discovery/staged-questions.md',
  'frameworks/needs-method.md', 'frameworks/question-design.md',
  'frameworks/plain-word-intake.md',
  'playbooks/lead-a-non-marketer.md'];

test('no instruction the chat agent gets asks it to be short', () => {
  const code = sources.filter((s) => CHAT_CODE.includes(s.file))
    .flatMap(({ file, text }) => strings(parse(text, { sourceType: 'module',
      plugins: ['typescript'] }).program).map((has) => ({ file, has })));
  assert.equal(new Set(code.map((c) => c.file)).size, CHAT_CODE.length);
  const packs = CHAT_PACK.map((f) => ({ file: PACK + f, has: fs
    .readFileSync(path.join(ROOT, PACK + f), 'utf8') }));
  assert.deepEqual([...code, ...packs].flatMap(({ file, has }) => {
    const m = CHAT_ASKS.exec(has.replace(/\s+/g, ' '));
    return m ? [`${file}: ${m[0]}`] : [];
  }), []);
});

test('planted: a short turn asked of the chat is found', () => {
  for (const s of ['Keep short turns.', 'At most about 5 sentences',
    'said back in one short line', 'in plain short sentences',
    'at most the 3 that block', 'at most 5 references']) {
    assert.match(s, CHAT_ASKS);
  }
});
