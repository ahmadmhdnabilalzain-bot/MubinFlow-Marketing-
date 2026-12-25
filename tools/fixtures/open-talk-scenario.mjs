#!/usr/bin/env node
// Walk of the open talk through the real seat door: claudeAsk, the usage
// gateway and the knowledge door are real; only the Claude command is a
// stand-in, so nothing is paid. Prints what docs/verification holds.
//   node --import tsx tools/fixtures/open-talk-scenario.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openTalkWorld } from '../lib/open-talk-testkit.mjs';
import { inviteText } from '../lib/open-talk.mjs';
import { folderTalkProblems } from '../lib/talk-gate.mjs';
import { had } from '../lib/had-testkit.mjs';

process.env.MF_SPEND_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'sp-'));
const say = (s = '') => console.log(s);
const ask = (to, question) => JSON.stringify({ ask: { to, question } });
const answered = (c) => c.task.includes('has answered');

function show(title, w, result) {
  say(`\n## ${title}`);
  for (const l of w.usage().filter((x) => x.outcome === 'ok')) {
    say(`  call ${l.role} step ${l.step} model ${l.model}`);
  }
  const dir = path.join(w.dir, 'talks');
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    for (const t of JSON.parse(fs.readFileSync(path.join(dir, f)))) {
      say(`  talk ${t.to} [${t.state}] in ${f}`);
      for (const x of t.turns) say(`    ${x.by} ${x.kind}: ${x.text}`);
    }
  }
  say(`  work returned: ${result?.text ?? '(none)'}`);
  say(`  cost USD: ${result?.costUsd.toFixed(2) ?? '-'}`);
  const held = folderTalkProblems(w.dir).join('; ');
  say(`  delivery held by: ${held || 'nothing'}`);
}

async function walk(title, seat) {
  const w = openTalkWorld();
  try { show(title, w, await w.run(seat)); } catch (e) {
    show(title, w);
    say(`  run stopped: ${e.message}`);
  }
}

await walk('1. never asks', () => 'Built for Ajman.');

await walk('2. asks, the one asked asks too, then a second colleague',
  (c) => {
    if (c.agent === 'creative-director') return 'Warm and plain.';
    if (c.agent === 'web-developer') {
      if (answered(c)) return 'SETTLED: plain words.\nForty characters.';
      return c.task.includes('(confirmed)') ? 'Forty characters.'
        : ask('creative-director', 'What tone for the hero line?');
    }
    if (c.agent === 'gulf-reader') return 'Name the city: Ajman.';
    if (c.task.includes('with gulf-reader (answered)')) {
      return 'SETTLED: I name Ajman.\nBuilt for Ajman.';
    }
    if (answered(c)) {
      return `SETTLED: under forty.\n${ask('gulf-reader',
        'Should the line name the city?')}`;
    }
    return ask('web-developer', 'How long may the hero line be?');
  });

await walk('3. never agreed: three rounds, then the manager rules', (c) => {
  if (c.agent === 'web-developer') {
    return c.task.includes('ruling') ? had('I have it.') : 'Forty characters.';
  }
  if (c.agent !== 'copywriter') return 'Forty at most.';
  if (c.task.includes('was ruled on')) return had('I have it: forty at most.');
  if (!c.task.includes('## Your talks') || answered(c)
    && !c.task.includes('(confirmed)')) {
    return ask('web-developer', 'May it be longer than forty?');
  }
  return 'Built for Ajman.';
});

await walk('4. the confirmation is withheld: work is not handed over',
  (c) => {
    if (c.agent === 'web-developer') return 'Forty characters.';
    return answered(c) ? 'Built for Ajman.'
      : ask('web-developer', 'How long may the hero line be?');
  });

say(`\nThe invite every asking seat is sent: ${
  inviteText('copywriter').length} characters, the same for a role each `
  + 'call (it sits in the cached system text).');
