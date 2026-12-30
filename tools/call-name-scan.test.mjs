// Every place that writes a request for an agent names it, `channel:` or
// `work:` (call-name.mjs refuses it at run time; this finds it before a
// run does, on every road, run or not).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// calls that never reach claudeAsk
const ELSEWHERE = {
  'tools/door-ab.mjs': 'a tool-use session, not claudeAsk',
  'tools/lead/replay.mjs': 'its own stand-in, no model',
  'tools/fixtures/call-name-walk.mjs': 'one call unnamed, to be refused',
};

const sources = () => execFileSync('git', ['ls-files', '--cached',
  '--others', '--exclude-standard', 'tools', 'apps', 'packages'],
{ cwd: ROOT, encoding: 'utf8' }).split('\n').filter((f) =>
  /\.(mjs|ts|js)$/.test(f) && !/\.test\.|\.d\.m?ts$|testkit/.test(f));

const CALL = /\b(claudeAsk|ask|seat|judge|call)\)?\(\s*\{/g;

/** `text` with comments and the insides of strings blanked, so braces,
 * commas and names are only those of code. */
function bare(text) {
  const skip = new RegExp([/\/\/[^\n]*/, /\/\*[\s\S]*?\*\//,
    /'(?:\\.|[^'\\\n])*'/, /"(?:\\.|[^"\\\n])*"/, /`(?:\\.|[^`\\])*`/]
    .map((r) => r.source).join('|'), 'g');
  return text.replace(skip, (m) => m.replace(/[^\n]/g, ' '));
}

/** The top level of the object that opens at `at`: what each comma-led
 * part starts with. */
function partsOf(code, at) {
  let depth = 0;
  let part = '';
  const parts = [];
  for (let i = at; i < code.length; i += 1) {
    const c = code[i];
    if ('{(['.includes(c)) depth += 1;
    if ('})]'.includes(c)) depth -= 1;
    if (depth === 0) break;
    if (depth === 1 && c === ',') { parts.push(part); part = ''; }
    else if (i > at) part += c;
  }
  return [...parts, part].map((p) => p.trim());
}

const keyOf = (p) => /^\w*/.exec(p)[0];

/** A part that names the call: the key itself, a spread of the caller's
 * own request (which carries its name), or a spread that sets one. */
const names = (p) => /^(channel|work)\b/.test(p)
  || /^\.\.\.[A-Za-z_]\w{0,3}$/.test(p)
  || (p.startsWith('...') && /\b(channel|work):/.test(p));

/** A request written here: claudeAsk's own, or, in tools/, any object
 * with a task and a model, system or step handed to an ask. */
function wants(file, name, keys) {
  if (name === 'claudeAsk') return true;
  return file.startsWith('tools/') && keys.includes('task')
    && ['model', 'system', 'step'].some((k) => keys.includes(k));
}

export function unnamed(file, text) {
  const code = bare(text);
  return [...code.matchAll(CALL)].filter((m) => {
    const at = m.index + m[0].length - 1;
    if (/function\s+$/.test(code.slice(0, m.index))) return false;
    const parts = partsOf(code, at);
    const keys = parts.map(keyOf);
    // a spread passes on the name its caller gave
    const factory = m[0].includes(')') && /\w\($/.test(code.slice(0, m.index));
    return !factory && wants(file, m[1], keys) && !parts.some(names);
  }).map((m) => `${file}:${code.slice(0, m.index).split('\n').length}`);
}

// a request composed for the metered door: a spread of what some caller
// gave is no name, the request says it itself
const METERED = /\bmeteredAsk\([^()]*\)\(\s*\{/g;

export function unmetered(file, text) {
  const code = bare(text);
  return [...code.matchAll(METERED)].filter((m) => !partsOf(code,
    m.index + m[0].length - 1).some((p) => /^(channel|work)\b/.test(p)))
    .map((m) => `${file}:${code.slice(0, m.index).split('\n').length}`);
}

test('a metered request that only spreads its caller is found', () => {
  const bad = "meteredAsk(job, ask)({ step: 'talk', files: [], ...q });";
  assert.equal(unmetered('tools/x.mjs', bad).length, 1);
  assert.deepEqual(unmetered('tools/x.mjs', bad.replace('files',
    "channel: 'people-judge', files")), []);
});

test('a request written with no name is found', () => {
  const bad = 'await (deps.ask ?? claudeAsk)({ model, task });\n'
    + 'await d.ask({ model, system, task });';
  const hidden = '\nask({ model, task, ...(files ? { files } : {}) });';
  assert.equal(unnamed('tools/x.mjs', bad + hidden).length, 3);
  const good = "claudeAsk({ work: 'draft', task });\n"
    + "d.ask({ channel: 'rule-read', model, task });\n"
    + 'ask({ ...q, model, task }); make(claudeAsk)({ task });';
  assert.deepEqual(unnamed('tools/x.mjs', good), []);
});

test('every written request names its channel or its work', () => {
  const found = sources().filter((f) => !ELSEWHERE[f])
    .flatMap((f) =>
    [unnamed, unmetered].flatMap((find) =>
      find(f, fs.readFileSync(path.join(ROOT, f), 'utf8'))));
  assert.deepEqual(found, []);
});
