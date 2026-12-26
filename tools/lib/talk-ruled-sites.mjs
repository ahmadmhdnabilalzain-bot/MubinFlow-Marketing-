// Which files of tools/ run a talk that a manager can rule on, read from
// the code: a `rule` of their own, or one taken from a shared maker of
// talk settings.
import fs from 'node:fs';
import path from 'node:path';
import { sources, treeOf } from './talk-guard.mjs';

const SHARED = /^(bossTalk|doorSeats|talkSeats|managerOf|mendTalk)$/;
const kids = (n) => Object.values(n).flat()
  .filter((c) => typeof c?.type === 'string');
const some = (n, test) => test(n) || kids(n).some((c) => some(c, test));
const isFn = (n) => /FunctionExpression$|^ObjectMethod$/.test(n?.type ?? '');
const talks = (n) => n.type === 'ImportDeclaration'
  && /talk/.test(n.source.value);
const rules = (n) => (n.type === 'CallExpression'
  && SHARED.test(n.callee.name ?? ''))
  || (n.type === 'ObjectMethod' && n.key.name === 'rule')
  || (n.type === 'ObjectProperty' && n.key.name === 'rule' && isFn(n.value));

const found = (n, test) => (test(n) ? n : kids(n).reduce((got, c) => got
  ?? found(c, test), null));

/** Every such file with the line of its first ruled talk. */
export function ruledSites(root) {
  return sources(path.join(root, 'tools')).flatMap((f) => {
    const tree = treeOf(fs.readFileSync(f, 'utf8'), f);
    const at = some(tree, talks) && found(tree, rules);
    return at ? [{ file: path.relative(root, f), line: at.loc.start.line }]
      : [];
  }).sort((a, b) => a.file.localeCompare(b.file));
}
