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

export function ruledFiles(root) {
  return sources(path.join(root, 'tools')).filter((f) => {
    const tree = treeOf(fs.readFileSync(f, 'utf8'), f);
    return some(tree, talks) && some(tree, rules);
  }).map((f) => path.relative(root, f)).sort();
}
