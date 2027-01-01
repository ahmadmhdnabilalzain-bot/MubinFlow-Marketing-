// Papers and trials that name a listed file: not a use, but worth a look.
import path from 'node:path';

const PAPER = new RegExp('^(docs|lab|org|evals|agents|skills|packages|tools)/'
  + '.*\\.(md|json|txt)$|^(docs|lab)/.*\\.(mjs|sh)$');
// papers in force today: a command they give may still be run by hand
const CURRENT = new RegExp('^(HANDOVER\\.md|docs/(standards|owner-orders|'
  + 'briefs/(next-lead|day-30))|.*runbook)', 'i');
const OWN = /^docs\/verification\/clean-up-code\//;

export function mentionsOf(tree, files) {
  const byBase = new Map();
  for (const f of files) {
    const b = path.posix.basename(f);
    byBase.set(b, [...(byBase.get(b) ?? []), f]);
  }
  const found = new Map();
  for (const paper of tree.files) {
    const paperwork = PAPER.test(paper) || CURRENT.test(paper);
    if (!paperwork || OWN.test(paper) || tree.size(paper) > 3e5) {
      continue;
    }
    const words = tree.read(paper).match(/[\w./-]+\.[a-z]{1,4}\b/g) ?? [];
    for (const word of new Set(words)) {
      for (const f of byBase.get(path.posix.basename(word)) ?? []) {
        if (!f.endsWith(word.replace(/^(\.\.?\/)+/, ''))) continue;
        const list = found.get(f) ?? new Set();
        found.set(f, list.add(paper));
      }
    }
  }
  return new Map([...found].map(([f, set]) => {
    const list = [...set].sort((a, b) => CURRENT.test(b) - CURRENT.test(a));
    const now = CURRENT.test(list[0]) ? 'a paper in force: ' : '';
    return [f, now + list.slice(0, 2).join(', ')
      + (list.length > 2 ? ` and ${list.length - 2} more` : '')];
  }));
}
