// tools/lead/prove.mjs: a red part fails, a cut part is NOT RUN, a restart
// keeps verdicts only, and no key or live address reaches a part.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { argsOf, guarded, kept, PLANTS, prove } from './lead/prove.mjs';
import { checked, toolParts } from './lead/prove-parts.mjs';
import { delayFaults } from './lead/proof/delay-lines.mjs';
import { judged } from './lead/proof/rigs-judge.mjs';
import { countsOf, runPart, safeEnv } from './lead/prove-run.mjs';
import { tableOf } from './lead/prove-table.mjs';

const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'prove-'));
const node = (name, code, limit = 20) =>
  ({ name, cwd: '.', limit, cmd: ['node', '-e', code] });
const quiet = () => {};

test('a red part fails and a hung one is not run', async () => {
  const out = dir();
  const rows = await prove([node('green', 'console.log("# pass 2")'),
    PLANTS.red, PLANTS.hang], out, out, quiet);
  assert.deepEqual(rows.map((r) => r.status),
    ['PASS', 'FAIL', 'NOT RUN']);
  assert.match(rows[2].why, /cut at 3 s/);
  assert.match(tableOf('h', rows), /1 passed, 1 failed, 1 not run/);
});

test('a restart keeps verdicts and runs what was not run', async () => {
  const out = dir();
  const parts = [node('green', ''), PLANTS.hang];
  await prove(parts, out, out, quiet);
  assert.equal(kept(out, 'green').status, 'PASS');
  assert.equal(kept(out, 'planted-hang'), undefined);
  const said = [];
  await prove(parts, out, out, (l) => said.push(l));
  assert.deepEqual(said, ['green: PASS (kept)', 'planted-hang: NOT RUN']);
});

test('a part with no command is not run, never passed', async () => {
  const got = await runPart({ name: 'x', cmd: null, why: 'none' }, '.',
    dir());
  assert.equal(got.status, 'NOT RUN');
});

test('no key and no live address reach a part', () => {
  const env = safeEnv({ ANTHROPIC_API_KEY: 'k', GH_TOKEN: 't',
    ANTHROPIC_BASE_URL: 'https://example.com', PATH: '/bin' });
  assert.deepEqual(Object.keys(env).sort(),
    ['ANTHROPIC_BASE_URL', 'NO_PROXY', 'PATH']);
  assert.equal(env.ANTHROPIC_BASE_URL, 'http://127.0.0.1:9');
});

test('the counts of both runners are read', () => {
  const tap = countsOf('ok 1 - a # TODO later\n# tests 3\n# pass 2\n'
    + '# fail 0\n# todo 1\n');
  assert.deepEqual([tap.tests, tap.pass, tap.todo, tap.todos],
    [3, 2, 1, ['a']]);
  const vit = countsOf('      Tests  1 failed | 4 passed (5)\n');
  assert.deepEqual([vit.tests, vit.pass, vit.fail], [5, 4, 1]);
});

test('every tools test is in one part; six-orders is told', () => {
  const files = ['tools/a.test.mjs', 'tools/talk-told-walk.test.mjs',
    'tools/paid-kill-x.test.mjs', 'tools/six-orders.test.mjs'];
  const parts = toolParts(files, { sixOrders: false });
  // a walk with no file of its name is told, never left out
  assert.match(parts.find((p) => p.name === 'late-yes').why, /MISSING/);
  const ran = parts.flatMap((p) => p.cmd ?? []).filter((c) =>
    c.endsWith('.test.mjs'));
  assert.deepEqual(ran.sort(), files.slice(0, 3).sort());
  assert.match(parts.at(-1).why, /7eaf52c2/);
});

test('the command line', () => {
  const a = argsOf(['abc', '--only', 'lines,names', '--plant', 'red']);
  assert.deepEqual([a.hash, a.only, a.plant, a.background],
    ['abc', ['lines', 'names'], ['red'], false]);
});

test('a list that ran no case does not pass', async () => {
  const out = dir();
  const [none, some] = await prove([
    { ...node('none', 'console.log("# tests 0")'), list: true },
    { ...node('some', 'console.log("# cases 2\\n# cases 3")'), list: true },
  ], out, out, quiet);
  assert.deepEqual([none.status, none.why], ['NOT RUN', 'says no case ran']);
  assert.deepEqual([some.status, some.cases], ['PASS', 5]);
});

test('a named file or script that is not there is loud', () => {
  const tree = dir();
  fs.writeFileSync(path.join(tree, 'package.json'), '{"scripts":{"a":"x"}}');
  const p = (cmd) => ({ name: 'p', cwd: '.', cmd });
  const [file, script, fine] = checked([p(['node', 'tools/gone.mjs']),
    p(['npm', 'run', 'b']), p(['npm', 'run', 'a'])], tree);
  assert.deepEqual([file.cmd, file.why],
    [null, 'MISSING: tools/gone.mjs']);
  assert.equal(script.why, 'MISSING: npm script b');
  assert.ok(fine.cmd);
});

test('each walk named in the table has its own file', () => {
  const parts = toolParts(['tools/lift-released-roads.test.mjs',
    'tools/talk-release-x.test.mjs'], { sixOrders: true });
  const own = (n) => parts.find((p) => p.name === n).cmd.at(-1);
  assert.equal(own('lift-released-roads'),
    'tools/lift-released-roads.test.mjs');
  assert.equal(own('release-walks'), 'tools/talk-release-x.test.mjs');
});

test('six orders runs only where no real model client can start', () => {
  assert.equal(guarded(process.cwd(), 'HEAD'), true);
  assert.equal(guarded(process.cwd(), 'no-such-hash'), false);
});

test('a rig that delivered nothing, or sent twice, fails', () => {
  const forty = 'END case=clean close=none delivered=3 sends=6\n'
    + 'END case=writer close=none delivered=0 sends=0\n'
    + 'END case=judge close=page delivered=6 sends=7\n';
  assert.deepEqual(judged('social', [forty]).map(([ok]) => ok),
    [true, false, false]);
  const seed = '== straight\nsends 2 places 2 over1 0 {}\n'
    + '  delivered piece p1 reel approved\nopen rows: 0\n== cut\n'
    + 'sends 3 places 2 over1 1 {}\n  delivered piece p1 reel approved\n'
    + 'open rows: 0\n== held\nsends 2 places 2 over1 0 {}\n'
    + '  delivered piece p1 reel held, script approved\nopen rows: 0\n';
  assert.deepEqual(judged('media', [seed]).map(([ok]) => ok),
    [true, false, false]);
});

test('the delay lines rule', () => {
  const line = (key, day, en) => ({ key, en,
    at: new Date(day * 86_400_000).toISOString() });
  const good = [line('delay/a', 2, 'late'), line('delay/a/still', 4, 'still')];
  assert.deepEqual(delayFaults(good, { since: 0 }), []);
  const bad = [line('delay/a', 0.5, 'pay up'), line('delay/a/still', 9, 'x')];
  assert.deepEqual(delayFaults(bad, { since: 0, done: 5 * 86_400_000 }),
    ['delay/a: sent within a day', 'delay/a: speaks of paying',
      'delay/a: sent after delivery']);
});

test('red only for what the machine lacks is not run', async () => {
  const out = dir();
  const machine = { job: 'j', tests: ['test_a'] };
  const py = (name, lines) => ({ ...node(name, `console.log(${
    JSON.stringify(lines)});process.exit(1)`), machine });
  const [only, more] = await prove([py('only', 'FAIL: test_a (x)'),
    py('more', 'FAIL: test_a (x)\nFAIL: test_b (x)')], out, out, quiet);
  assert.deepEqual([only.status, more.status], ['NOT RUN', 'FAIL']);
  assert.match(only.why, /GitHub's run, job j/);
});

test('a held media case is judged by the seller\'s own log', () => {
  const block = (title, sends, over, pieces, more = '') => `== ${title}\n`
    + `${more}sends ${sends} places ${sends} over1 ${over} {}\n`
    + 'delivered piece p1 motion approved\n'.repeat(pieces)
    + 'open rows: 0\n';
  const straight = block('straight', 21, 0, 3);
  const went = (unfiled, said, seen, held = 1) => `went on: ${held} held `
    + `rows; seller shows ${unfiled} unfiled; rows say ${said} lost, `
    + `seller has ${seen}\n`;
  const one = (b) => judged('media', [straight + b])[1][0];
  assert.equal(one(block('cut', 23, 2, 3, went(2, 2, 2))), true);
  assert.equal(one(block('cut', 21, 0, 3, went(0, 0, 0))), true);
  // the row says lost what the seller never got
  assert.equal(one(block('cut', 21, 0, 3, went(0, 2, 0))), false);
  assert.equal(one(block('cut', 6, 0, 2, went(0, 0, 0))), false);
  assert.equal(one(block('cut', 24, 3, 3, went(2, 2, 2))), false);
  assert.equal(one(block('cut', 23, 2, 3, went(2, 2, 2, 2))), false);
});

test('each one-yes road is its own part, with no default limit', () => {
  const parts = toolParts(['tools/paid-yes-logo.test.mjs',
    'tools/other.test.mjs'], { sixOrders: true });
  const yes = parts.find((p) => p.name === 'paid-yes-logo');
  assert.ok(yes.cmd.includes('--test-timeout=5000000'));
  assert.ok(!parts.some((p) => p !== yes
    && p.cmd?.includes('tools/paid-yes-logo.test.mjs')));
});

test('order cases are counted apart, and a test unaccounted fails',
  async () => {
    const c = countsOf('      Tests  12 passed (12)\n'
      + 'ORDER CASES 6, FAILED 0\n');
    assert.deepEqual([c.tests, c.pass, c.cases, c.casesFailed],
      [12, 12, 6, 0]);
    const run = (name, out) => runPart(node(name,
      `process.stdout.write(${JSON.stringify(out)})`), '.', dir());
    assert.equal((await run('short', '# tests 3\n# pass 2\n')).status,
      'FAIL');
    assert.equal((await run('named', '# tests 3\n# pass 2\n# todo 1\n'))
      .status, 'PASS');
    assert.equal((await run('order', 'ORDER CASES 2, FAILED 1\n')).status,
      'FAIL');
  });
