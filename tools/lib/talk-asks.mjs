// Every ask of the running code that names a talk channel, and whether it
// carries a mark of a turn, so that the door asks for the points beside
// the words. Read by tools/talk-asks-marked.test.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { bare, blockAt } from './every-task-text.mjs';

const MARK = new RegExp(['"settled":\\s?true\\|false',
  '"confirmed":\\s?true', '"stands":\\s?true',
  'You were asked to mend', 'still finds the points', '"SETTLED: "',
  'In "words", each in', '\\b(HAVE_ASK|RULE_ASK|TALK_FORM|TAKE_ASK)\\b',
  '\\b(FULL|FORM|holds|turnOf)\\b', '\\bturn: ', 'pointsOnly'].join('|'));
const ASK = /\b(?:ask|call|seatAsk)\(\s*\{/g;
const CHANNEL =
  /\bchannel(?::\s*['"]([\w-]+)['"]|:\s*[\w.]+|(?=\s*[,}]))/;
const NOT_CODE = /\.test\.|testkit|cases|fixture|standin|talk-probes|walk/;

const walk = (root, dir) => fs.readdirSync(path.join(root, dir),
  { withFileTypes: true }).flatMap((e) => (e.isDirectory()
  ? walk(root, `${dir}/${e.name}`) : [`${dir}/${e.name}`]));

/** { file: text } of both roads; `plant` replaces a file's text. */
export function askFiles(root, plant = {}) {
  const roads = ['tools', ...fs.readdirSync(path.join(root, 'packages'))
    .map((p) => `packages/${p}/src`)
    .filter((d) => fs.existsSync(path.join(root, d)))];
  const files = roads.flatMap((d) => walk(root, d))
    .filter((f) => /\.(mjs|ts)$/.test(f) && !NOT_CODE.test(f)
      && !f.includes('node_modules'));
  return Object.fromEntries(files.map((f) => [f,
    plant[f] ?? fs.readFileSync(path.join(root, f), 'utf8')]));
}

/** Whether the call at `at` is an ask of a channel with no mark. */
function isBare(text, at, ids) {
  const { all } = blockAt(text, at);
  const named = CHANNEL.exec(all);
  if (!named || (named[1] && !ids.has(named[1]))) return false;
  return !MARK.test(all);
}

/** [{ file, bare }] for each file that holds an unmarked ask. */
export function bareAsks(files, channels) {
  const ids = new Set(channels.map((c) => c.id));
  return Object.entries(files).map(([file, raw]) => {
    const text = bare(raw);
    const found = [...text.matchAll(ASK)].filter((m) =>
      isBare(text, m.index + m[0].length - 1, ids));
    return { file, bare: found.length };
  }).filter((f) => f.bare).sort((a, b) => a.file.localeCompare(b.file));
}
