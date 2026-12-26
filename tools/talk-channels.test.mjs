import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { listFaults, probeFile, reaches, talkSites, unbuilt }
  from './lib/talk-channels.mjs';
import { probeFaults } from './talk-probes/shape.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const LIST = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/talk-channels.json'), 'utf8'));

test('every way one agent reaches another is on the list', () => {
  assert.deepEqual(listFaults(LIST, ROOT), []);
});

test('a new channel that is not on the list is found', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'talks-'));
  const put = (f, text) => {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), text);
  };
  put('tools/lib/new-judge.mjs', 'await claudeAsk({ model });\n');
  put('packages/x/src/new-task.ts', 'await tx.create(c, "task", t);\n');
  put('tools/lib/plain.mjs', 'export const a = 1;\n');
  // no file name silences the scan
  put('tools/lib/x-cases.mjs', 'claudeAsk();\n');
  assert.deepEqual(talkSites(root), ['packages/x/src/new-task.ts',
    'tools/lib/new-judge.mjs', 'tools/lib/x-cases.mjs']);
  const faults = listFaults({ gates: {}, channels: [], noTalk: [] }, root);
  assert.equal(faults.length, 3);
  fs.rmSync(root, { recursive: true, force: true });
});

// one planted file for each form a door or a task can take
const FORMS = {
  'tools/a.mjs': "import { x } from './lib/claude-ask.mjs';",
  'tools/b.mjs': "const m = await import('./lib/model-door.mjs');",
  'tools/c.mjs': 'await (deps.ask ?? claudeAsk)({ model });',
  'tools/d.mjs': "import { readers } from './lib/study-claude.mjs';",
  'tools/e.mjs': 'export const run = ({ ask, file }) => ask(file);',
  'tools/f.mjs': 'makers({ ask: stepAsk(claudeAsk) });',
  'apps/web/src/g.ts': 'return claudeAsk({ model, system });',
  'packages/x/live/h.mjs': 'const { claudeAsk } = await at();',
  'packages/x/src/i.ts': "import { createRunner } from '@payroll/runner';",
  'packages/x/src/j.ts': "from '@anthropic-ai/claude-agent-sdk';",
  'packages/x/src/k.ts': 'await tx.create(client, "task", task);',
  'packages/x/src/l.ts': 'const host = tools.forRun({ client });',
  'packages/x/src/m.ts': "import { modelAsk } from './model-ask';",
  'tools/n.mjs': "spawn('node', [path.join(root, 'tools/claude-seat.mjs')]);",
  'tools/o.mjs': "await geminiFetch(url, init);",
  'tools/p.mjs': "const r = await throughDoor(url);",
};

test('each form of reaching an agent is found where planted', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'forms-'));
  for (const [f, text] of Object.entries({ ...FORMS,
    'tools/comment.mjs': '// claudeAsk is named here only\n',
    'tools/tests/t.mjs': 'claudeAsk();' })) {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), `${text}\n`);
  }
  assert.deepEqual(talkSites(root), Object.keys(FORMS).sort());
  fs.rmSync(root, { recursive: true, force: true });
});

test('a row with no confirmation is refused', () => {
  const bad = structuredClone(LIST);
  delete bad.channels[0].confirm;
  assert.ok(listFaults(bad, ROOT).includes(
    `${bad.channels[0].id}: no confirm`));
});

test('a row with no rounds says why', () => {
  const bad = structuredClone(LIST);
  delete bad.channels.find((r) => r.id === 'override').roundsWhy;
  assert.ok(listFaults(bad, ROOT).includes('override: bad rounds'));
});

test('only the named rows differ from three rounds, each by name', () => {
  assert.deepEqual(LIST.channels.filter((r) => r.rounds !== undefined)
    .map((r) => [r.id, r.rounds]), [
    ['override', 0],
    ['chat-reply', 2],
    ['picture-judge', 1],
    ['intake-watch', 1]]);
});

test('every channel on the list has its confirmation built', () => {
  assert.deepEqual(unbuilt(LIST, ROOT), []);
});

test('each built tools channel, run for real, blocks, confirms and goes up',
  async () => {
    // an app row with a probe here has a tools side: run for that too
    const rows = LIST.channels.filter((r) => r.built && (r.road === 'tools'
      || fs.existsSync(probeFile(ROOT, r.id))));
    assert.ok(rows.some((r) => r.id === 'hand-over'));
    for (const { id, rounds } of rows) {
      const probe = (await import(probeFile(ROOT, id))).default;
      assert.deepEqual(probeFaults(id, await probe(), rounds), []);
    }
  });

test('a probe that shows nothing is refused', () => {
  assert.equal(probeFaults('x', {}).length, 5);
});

// the list names a file whole, so a stand-in on it is allowed only the
// lines named here that reach an agent
const STAND_INS = {
  'tools/lib/told-testkit.mjs': ['deps: { ask, jobsRoot: dir }, '
    + 'made: { role: \'graphic-designer\' } };'],
  'tools/talk-probes/forever.mjs': ['await ask({ step: \'rule\' });',
    'await ask({ step: \'have\', task: \'Say whether you have this '
    + 'ruling\' });'],
};
const reaching = (text) => text.split('\n')
  .filter((l) => reaches(l)).map((l) => l.trim());

test('a stand-in on the list reaches only by its named lines', () => {
  for (const [f, lines] of Object.entries(STAND_INS)) {
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.deepEqual(reaching(text), lines, f);
    for (const road of ["import { x } from './claude-ask.mjs';",
      "await import('./model-door.mjs');", 'await claudeAsk({ model });',
      'await deps.ask({ model });', 'await generateWith(seat, task);']) {
      assert.deepEqual(reaching(`${text}\n${road}\n`), [...lines, road],
        road);
    }
  }
});
