import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { join, main, parseRecord, rowMessages } from './chat-record.mjs';
import { cleanBlock, makeScrubber, wrap } from './lib/chat-text.mjs';

const at = (time, day = '22') => `2026-12-${day}T${time}.000Z`;
const human = { kind: 'human' };
const owner = (text, time, day) => ({
  type: 'user', origin: human, timestamp: at(time, day),
  message: { content: text },
});
const queued = (prompt, time, kind = 'human') => ({
  type: 'attachment', timestamp: at(time),
  attachment: { type: 'queued_command', origin: { kind }, prompt },
});
const lead = (text, time, extra = {}) => ({
  type: 'assistant', timestamp: at(time),
  message: { content: [{ type: 'text', text }] }, ...extra,
});
const said = (rows) => rows.flatMap(rowMessages)
  .filter((m) => m.text).map((m) => `${m.who}:${m.text}`);

function tmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'chat-record-'));
}

// Writes a log (and optional extras), runs the tool, returns the day files.
async function run(rows, { dir = tmp(), tail = '', gap, words } = {}) {
  const log = path.join(dir, 'log.jsonl');
  fs.writeFileSync(log, rows.map((r) => `${JSON.stringify(r)}\n`).join('')
    + tail);
  const argv = [log, path.join(dir, 'out', 'chat.md')];
  if (gap) {
    const file = path.join(dir, 'gap.jsonl');
    fs.writeFileSync(file, gap.map((r) => JSON.stringify(r)).join('\n'));
    argv.push('--before', file);
  }
  if (words) {
    const file = path.join(dir, 'words.txt');
    fs.writeFileSync(file, words.join('\n'));
    argv.push('--private', file);
  } else argv.push('--no-private');
  await main(argv);
  const out = path.join(dir, 'out');
  const files = Object.fromEntries(fs.readdirSync(out).sort()
    .map((f) => [f, fs.readFileSync(path.join(out, f), 'utf8')]));
  return { dir, files };
}

test('owner turns come from user rows and queued commands', () => {
  const blocks = [{ type: 'text', text: 'two' }, { type: 'image' }];
  assert.deepEqual(said([
    owner('one', '01:00:00'), queued(blocks, '01:01:00'),
    queued('a task notice', '01:02:00', 'task-notification'),
    queued('a peer note', '01:03:00', 'peer'),
    { type: 'user', timestamp: at('01:04:00'),
      message: { content: [{ type: 'tool_result', content: 'x' }] } },
  ]), ['Owner:one', 'Owner:two\n\n(A file or picture was attached.)']);
});

test('lead turns are text blocks only', () => {
  const row = lead('hello', '01:00:00');
  row.message.content.unshift({ type: 'thinking', thinking: 'secret' },
    { type: 'tool_use', name: 'Bash' });
  assert.deepEqual(said([row]), ['Lead:hello']);
});

test('harness rows and blocks are left out', () => {
  assert.deepEqual(said([
    lead('a', '01:00:00', { isMeta: true }),
    lead('b', '01:00:00', { isSidechain: true }),
    { ...owner('c', '01:00:00'), isCompactSummary: true },
    lead('Tool loaded.', '01:00:00'),
    owner('[Image: original 10x10]', '01:00:00'),
    owner('[Request interrupted by user]', '01:00:00'),
    owner('<local-command-stdout>ok</local-command-stdout>', '01:00:00'),
    owner('<command-name>/model</command-name>', '01:00:00'),
    owner('Base directory for this skill: /x\n\n# Skill', '01:00:00'),
  ]), []);
  const synthetic = lead('No response requested.', '01:00:00');
  synthetic.message.model = '<synthetic>';
  assert.deepEqual(said([synthetic]), []);
  assert.equal(cleanBlock('<system-reminder>\nx\n</system-reminder>\nhi'),
    'hi');
});

test('a twin stands once; the same words later stay', () => {
  const m = (time, text = 'Update', who = 'Owner') =>
    ({ who, at: at(time), text });
  assert.equal(join([m('01:00:00'), m('01:00:01')], []).length, 1);
  assert.equal(join([m('01:00:00'), m('03:00:00')], []).length, 2);
  const between = [m('01:00:00'), m('01:00:10', 'ok', 'Lead'),
    m('01:00:20')];
  assert.equal(join(between, []).length, 3);
});

test('recovered rows join in time order without doubles', async () => {
  const gap = [
    { who: 'Owner', at: at('23:00:00', '21'), text: 'evening words' },
    { who: 'Lead', at: at('00:30:00'), text: 'night words' },
    { who: 'Owner', at: at('01:00:00'), text: 'both' },
  ];
  const rows = [lead('first', '01:00:00'), owner('both', '01:00:00')];
  const { files } = await run(rows, { gap });
  assert.deepEqual(Object.keys(files),
    ['chat-2026-12-21-evening.md', 'chat-2026-12-22.md']);
  const day = parseRecord(files['chat-2026-12-22.md']);
  assert.deepEqual(day.map((b) => b.body), ['night words', 'first', 'both']);
  assert.match(files['chat-2026-12-21-evening.md'],
    /### Owner, 2026-12-21 23:00Z\n\nevening words\n/);
});

test('a refresh keeps the recovered and earlier part', async () => {
  const gap = [{ who: 'Owner', at: at('00:10:00'), text: 'recovered' }];
  const rows = [lead('first', '01:00:00')];
  const { dir } = await run(rows, { gap });
  const { files } = await run([...rows, lead('next', '02:00:00')], { dir });
  const bodies = parseRecord(files['chat-2026-12-22.md']).map((b) => b.body);
  assert.deepEqual(bodies, ['recovered', 'first', 'next']);
  const other = await run([lead('new account', '05:00:00')], { dir });
  assert.deepEqual(parseRecord(other.files['chat-2026-12-22.md'])
    .map((b) => b.body), ['recovered', 'first', 'next', 'new account']);
});

test('a day is never rewritten shorter', async () => {
  const gap = [{ who: 'Owner', at: at('23:00:00', '21'), text: 'late' }];
  const rows = [lead('one', '01:00:00'), owner('two', '02:00:00'),
    lead('three', '03:00:00')];
  const first = await run(rows, { gap });
  const less = await run([rows[0], lead('four', '04:00:00')],
    { dir: first.dir });
  assert.deepEqual(parseRecord(less.files['chat-2026-12-22.md'])
    .map((b) => b.body), ['one', 'two', 'three', 'four']);
  assert.equal(less.files['chat-2026-12-21-evening.md'],
    first.files['chat-2026-12-21-evening.md']);
  const again = await run([rows[0]], { dir: first.dir });
  assert.equal(again.files['chat-2026-12-22.md'],
    less.files['chat-2026-12-22.md']);
});

test('same input, same output; old days are not rewritten', async () => {
  const rows = [owner('old', '23:00:00', '21'), lead('new', '01:00:00')];
  const first = await run(rows);
  const old = path.join(first.dir, 'out', 'chat-2026-12-21.md');
  fs.utimesSync(old, new Date(0), new Date(0));
  const next = await run([...rows, lead('more', '02:00:00')],
    { dir: first.dir });
  assert.equal(fs.statSync(old).mtimeMs, 0);
  assert.ok(next.files['chat-2026-12-22.md']
    .startsWith(first.files['chat-2026-12-22.md']));
});

test('a half-written last line is skipped', async () => {
  const { files } = await run([lead('whole', '01:00:00')],
    { tail: '{"type":"assistant","mess' });
  assert.match(files['chat-2026-12-22.md'], /\nwhole\n/);
});

// Key-shaped strings are built from pieces so no scanner trips on them.
const glue = (...parts) => parts.join('');
const hex = 'ab12cd34';
const SECRETS = {
  email: glue('some.one', '@', 'example.com'),
  phone: glue('+971', ' 50 123 4567'),
  local: glue('050', ' 123 4567'),
  anthropic: glue('sk-', 'ant-api03-', 'Ab1'.repeat(12)),
  github: glue('gh', 'p_', 'a1B2'.repeat(9)),
  aws: glue('AK', 'IA', 'ABCD1234EFGH5678'),
  google: glue('AI', 'za', 'Sy1'.repeat(12)),
  render: glue('rn', 'd_', 'x9Y8'.repeat(8)),
  jwt: glue('ey', 'JhbGciOiJIUzI1', '.ey', 'JzdWIiOiIxMjM0', '.sig1'),
  bearer: glue('Bear', 'er ', 'abc123def456ghi'),
  assigned: glue('API_', 'KEY=', 'q1w2e3r4t5y6'),
  session: glue('sess', 'ion_', '01AbCdEfGhJk'),
  env: glue('en', 'v_', '01AbCdEfGhJk'),
  trigger: glue('tr', 'ig_', '01AbCdEfGhJk'),
  tool: glue('tool', 'u_', '01AbCdEfGhJk'),
  uuid: glue(hex, '-ab12-cd34-ef56-', 'ab12cd34ef56'),
  link: glue('https://claude', '.ai/code/sess', 'ion_01AbCd'),
  account: glue(hex, hex, hex, hex),
  root: glue('/ro', 'ot/.claude/projects/x.jsonl'),
  temp: glue('/t', 'mp/claude-0/s/1/scratchpad'),
  track: glue('?s', 'i=', 'pjvIG2Gy2A2d5K'),
};

test('private things of every shape are removed', () => {
  const { scrub, counts } = makeScrubber();
  for (const [name, value] of Object.entries(SECRETS)) {
    const out = scrub(`see ${value} now`);
    const core = value.replace(/^(Bearer |API_KEY=|\?si=)/, '');
    assert.ok(!out.includes(core), `${name} left in: ${out}`);
  }
  assert.ok(counts.key > 0 && counts.email === 1 && counts.phone === 2);
});

test('dates, paths, models, prices and public sites stay', () => {
  const keep = 'On 2026-12-22 16:00Z claude-opus-5-6 cost USD 11.45 (AED '
    + '1,250,000); see tools/lib/chat-text.mjs and https://fal.ai/models/'
    + 'meta/muse-video-2, commit ' + 'a1b2c3d4e5'.repeat(4) + ', 155-160.';
  assert.equal(makeScrubber().scrub(keep), keep);
});

test('an uploaded file keeps its name, not its path', () => {
  const up = glue('/ro', 'ot/.claude/uploads/abc/d7ac98e5-Brief.pdf');
  assert.equal(makeScrubber().scrub(`@"${up}"`), '@"Brief.pdf"');
});

test('private words are replaced, whole words only', async () => {
  const { files } = await run([lead('Zebra shop, zebras, Zebrafish',
    '01:00:00')], { words: ['zebra'] });
  assert.match(files['chat-2026-12-22.md'],
    /\[another project\] shop, \[another project\], Zebrafish/);
});

const squash = (s) => s.replace(/\s+/g, '');

test('a word made private later is masked in filed blocks too', async () => {
  // The wrap splits the two-word name at its space and the long one inside.
  const two = `${'a'.repeat(70)} Quux Lantern end`;
  const long = `${'b'.repeat(75)}Vexillum/end`;
  const gap = [{ who: 'Owner', at: at('23:00:00', '21'), text: two }];
  const rows = [lead('start', '01:00:00'), lead(two, '02:00:00'),
    owner(long, '02:00:00')];
  const first = await run(rows, { gap });
  const words = ['quux lantern', `${'b'.repeat(75)}vexillum`];
  const { files } = await run(rows, { dir: first.dir, words });
  for (const [name, text] of Object.entries(files)) {
    assert.doesNotMatch(squash(text), /quux|lantern|vexillum/i, name);
    assert.equal(parseRecord(text).length,
      parseRecord(first.files[name]).length, name);
  }
});

test('a name wrapped inside a nested quote is masked too', async () => {
  const name = `${'a'.repeat(65)} Quux Lantern end`;
  const rows = [lead(`> > ${name}`, '01:00:00'),
    lead(`>> ${name}`, '02:00:00')];
  const first = await run(rows);
  const filed = first.files['chat-2026-12-22.md'];
  assert.match(filed, /Quux\n> > Lantern/);
  assert.match(filed, /Quux\n>> Lantern/);
  const { files } = await run(rows,
    { dir: first.dir, words: ['quux lantern'] });
  const text = files['chat-2026-12-22.md'];
  assert.doesNotMatch(text, /quux|lantern/i);
  assert.equal(parseRecord(text).length, 2);
});

test('within the log a fresh block replaces the filed one', async () => {
  const start = lead('start', '01:00:00');
  const first = await run([start, lead('old wording', '02:00:00')]);
  const { files } = await run([start, lead('new wording', '02:00:00'),
    lead('second', '02:00:30')], { dir: first.dir });
  assert.deepEqual(parseRecord(files['chat-2026-12-22.md'])
    .map((b) => b.body), ['start', 'new wording', 'second']);
});

test('it refuses to run without --private or --no-private', async () => {
  await assert.rejects(main(['log.jsonl', 'out.md']), /--private/);
});

test('long lines wrap at 80 and nothing is lost', () => {
  const long = 'word '.repeat(40).trim();
  const url = `https://example.com/${'part/'.repeat(30)}`;
  const text = [long, `- ${long}`, `| ${long} | b |`, '```',
    `    const x = '${'y'.repeat(100)}';`, '```', url].join('\n');
  const out = wrap(text);
  assert.ok(out.split('\n').every((l) => l.length <= 80));
  assert.equal(squash(out), squash(text));
});

test('lists keep their shape and short rows are untouched', () => {
  const rows = wrap(`- ${'word '.repeat(30)}`).split('\n');
  assert.ok(rows.length > 1);
  assert.ok(rows.slice(1).every((l) => /^ {2}word/.test(l)));
  const table = '| a | b |\n|---|---|\n\n    indented   code';
  assert.equal(wrap(table), table);
  const dash = wrap(`${'a'.repeat(76)} b - c`).split('\n')[1];
  assert.ok(!dash.startsWith('- '));
});
