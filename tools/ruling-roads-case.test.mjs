// A manager's ruling is never asked without the whole case (5dp, 5dh).
// Every road that asks one is found here: a new one that shows no case
// fails, by file and line.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { casedSeat } from './lib/ruling-case.mjs';

const ROOT = new URL('../', import.meta.url).pathname;
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const walk = (dir, ext) => fs.readdirSync(path.join(ROOT, dir),
  { recursive: true }).map((f) => path.join(dir, String(f)))
  .filter((f) => f.endsWith(ext) && !f.includes('node_modules'));

const SOURCES = fs.readdirSync(path.join(ROOT, 'packages'))
  .filter((p) => fs.existsSync(path.join(ROOT, 'packages', p, 'src')))
  .flatMap((p) => walk(`packages/${p}/src`, '.ts'))
  .filter((f) => !f.endsWith('contract/src/ruling.ts'));

/** The text from the bracket at `at` to the one that closes it. */
function inside(text, at) {
  let depth = 0;
  for (let i = at; i < text.length; i += 1) {
    if (text[i] === '(') depth += 1;
    else if (text[i] === ')' && (depth -= 1) === 0) return text.slice(at, i);
  }
  return text.slice(at);
}

/** The rulings of `text` that are handed no case, by line. A name alone
 * passes on a seat that is judged where it is made. */
function bare(text) {
  return [...text.matchAll(/\bmarketingRuling\(/g)].flatMap((m) => {
    const body = inside(text, m.index + m[0].length - 1);
    const passed = /^\(\s*[\w.]*(rule|takeBack)!?$/.test(body);
    return passed || /MarketingSeen|\bseen\b|cased|caseOf/.test(body) ? []
      : [text.slice(0, m.index).split('\n').length];
  });
}

/** A question put to the manager by a tool. It carries the case only as a
 * talk's own `rule` (talk-ruling.mjs runs that inside asRuling), inside
 * asRuling, or from a seat made with casedSeat. */
const ASKS = new RegExp('\\b(say|move|seat)\\(\\s*(c, )?(\\w+\\.)?ruler\\b'
  + '|\\bruler: \\w*[sS]eat\\(', 'g');
const CASED = new RegExp('\\b\\w*[rR]ule(: | = )(async )?(\\([\\w, ]*\\) => )+'
  + '|asRuling\\(|casedSeat\\(');
// `move` puts its ruling through asRuling itself (adjust-check.mjs)
const holes = (text) => [...text.matchAll(ASKS)].filter((m) => !CASED
  .test(text.slice(Math.max(0, m.index - 120), m.index + m[0].length))
  && !(m[1] === 'move' && /asRuling\(put/.test(text)))
  .map((m) => text.slice(0, m.index).split('\n').length);

test('every ruling in the app is handed the case', () => {
  const found = SOURCES.flatMap((f) => bare(read(f))
    .map((line) => `${f}:${line}`));
  assert.deepEqual(found, []);
});

test('every tool that asks the manager itself carries the case', () => {
  assert.deepEqual(walk('tools/lib', '.mjs').flatMap((f) => holes(read(f))
    .map((line) => `${f}:${line}`)), []);
});

test('a planted road with no case is found', () => {
  const planted = 'const s = {\n  rule: marketingRuling(async (t) =>\n'
    + '    ask(t.ruler, history(t))),\n};';
  assert.deepEqual(bare(planted), [2]);
  assert.deepEqual(holes('const a = 1;\nawait say(t.ruler, "rule", x);'),
    [2]);
  assert.deepEqual(holes("ruler: seat('ruler', 'creative-director')"), [1]);
  assert.deepEqual(holes('rule: (t) => say(t.ruler, form)'), []);
});

test('a seat of its own is asked with the case, or not at all', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cased-'));
  const docs = path.join(root, 'internal', 'J1', 'docs');
  fs.mkdirSync(docs, { recursive: true });
  const asked = [];
  const seat = casedSeat({ ask: (q) => asked.push(q) },
    { job: 'J1', root });
  seat.ask('Rule.');
  assert.match(asked[0], /client's brief[^]*client's own words[^]*Rule\./);
  // a brief on file that cannot be read is no brief to rule without
  fs.writeFileSync(path.join(docs, 'client-brief.json'), '{half');
  assert.throws(() => seat.ask('Rule.'), SyntaxError);
  assert.equal(asked.length, 1);
});
