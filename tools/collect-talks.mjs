#!/usr/bin/env node
// Records what the talk probes and test runs do: every talk handed to
// probeFaults, and every talk opened. It patches the two files for the
// run only and puts them back. No model is called: every seat is the
// probe's or the test's own stand-in.
//   node tools/collect-talks.mjs <out-dir> -- <command> [args]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = new URL('..', import.meta.url).pathname;
const [out, , cmd, ...args] = process.argv.slice(2);
if (!out || !cmd) throw new Error('usage: <out-dir> -- <command> [args]');
fs.mkdirSync(out, { recursive: true });

const note = (file, value) => `if (process.env.TALK_DIR) process
    .getBuiltinModule('fs').appendFileSync(\`\${process.env.TALK_DIR}/${
  file}\`, \`\${JSON.stringify(${value})}\\n\`);\n  `;

const PATCHES = [
  ['tools/talk-probes/shape.mjs', '  const out = [];\n',
    note('probes.jsonl', '{ id, rounds, got: { confirmed: got?.confirmed,'
      + ' third: got?.third } }')],
  ['packages/engine/src/marketing/talks.ts',
    '  return i.answered === undefined',
    note('opens.jsonl', '{ channel: i.channel, id: t.id, to: t.to,'
      + ' by: t.asker, answered: i.answered !== undefined, run: process.env'
      + '.TALK_RUN ?? process.argv.at(-1) }')],
];

// every move of a talk, in the same stream as the counted calls
const move = (talk, open) => note('calls.jsonl', `{ ${open}id: ${talk}.id,`
  + ` turns: ${talk}.turns.map((x) => [x.by, x.kind, x.at, x.text]) }`);
const ENGINE = 'packages/engine/src/marketing/talks.ts';
const YES = 'const yes = (talk: MarketingTalk): MarketingTalkMove => '
  + '({ ok: true, talk });\n';
const OPENED = '  return i.answered === undefined ? t\n'
  + '    : { ...add(t, t.to, "answer", i.answered, at), state: "answered",\n'
  + '      answer: i.answered, answeredAt: at };\n';

const saved = new Map();
try {
  const patch = (f, before, after) => {
    const file = path.join(ROOT, f);
    const text = fs.readFileSync(file, 'utf8');
    if (text.split(before).length !== 2) throw new Error(`${f}: no seam`);
    if (!saved.has(file)) saved.set(file, text);
    fs.writeFileSync(file, text.replace(before, () => after));
  };
  for (const [f, before, add] of PATCHES) {
    patch(f, before, `  ${add}${before.trimStart()}`);
  }
  patch(ENGINE, YES, 'const yes = (talk: MarketingTalk): MarketingTalkMove'
    + ` => {\n  ${move('talk', '')}return { ok: true, talk };\n};\n`);
  patch(ENGINE, '  return i.answered === undefined', `  const made: any = `
    + 'i.answered === undefined ? t : { ...add(t, t.to, "answer", '
    + `i.answered, at) };\n  ${move('made', 'open: true, ')}`
    + 'return i.answered === undefined');
  const r = spawnSync(cmd, args, { stdio: 'inherit',
    env: { ...process.env, TALK_DIR: path.resolve(out) } });
  process.exitCode = r.status ?? 1;
} finally {
  for (const [file, text] of saved) fs.writeFileSync(file, text);
}
