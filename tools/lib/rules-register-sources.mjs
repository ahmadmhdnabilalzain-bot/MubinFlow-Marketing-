// The owner's lists, found in their files (LEDGER 4sd to 4tc). Each
// source reads its file and returns items { id, n, text, group }.
import fs from 'node:fs';
import path from 'node:path';
import { bullets, numbered } from './rules-register-parse.mjs';

const lines = (root, f) => fs.readFileSync(path.join(root, f), 'utf8')
  .split('\n');
const at = (ls, re, from = 0) => {
  const i = ls.findIndex((l, k) => k >= from && re.test(l));
  return i < 0 ? ls.length : i;
};
const pad = (n, w = 3) => String(n).padStart(w, '0');

function ui1(root) {
  const ls = lines(root, 'docs/standards/ui-bans.md');
  const end = at(ls, /^## How the lead reads/);
  return bullets(ls.slice(at(ls, /^## 1\./), end))
    .map((b) => ({ id: `ui1-${pad(b.i, 2)}`, n: b.i, ...b }));
}

function ui2(root) {
  const ls = lines(root, 'docs/standards/ui-bans-2.md');
  const sec = (a, b) => ls.slice(at(ls, a), at(ls, b));
  const A = numbered(sec(/^## A\./, /^## B\./))
    .map((x) => ({ id: `ui2-A${x.n}`, ...x, group: 'A rulings' }));
  const bl = (tag, ls2) => bullets(ls2).map((x) => (
    { id: `ui2-${tag}${pad(x.i, 2)}`, n: x.i, ...x }));
  const E = sec(/^## E\./, /^\u0000/);
  const eAudit = numbered(E.slice(at(E, /^Self-audit/)))
    .map((x) => ({ id: `ui2-S${x.n}`, ...x, group: 'Self-audit' }));
  const eBul = bl('E', E.slice(0, at(E, /^Self-audit/)));
  return [...A, ...bl('B', sec(/^## B\./, /^## C\./)),
    ...bl('C', sec(/^## C\./, /^## D\./)), ...eBul, ...eAudit];
}

function ui3(root) {
  const ls = lines(root, 'docs/standards/ui-bans-3.md');
  return numbered(ls.slice(0, at(ls, /^## Part 2/)))
    .map((x) => ({ id: `ui3-${pad(x.n)}`, ...x }));
}

const owner = (tag, file, from, root) => {
  const ls = lines(root, file);
  return numbered(ls.slice(at(ls, from)))
    .map((x) => ({ id: `${tag}-${pad(x.n)}`, ...x }));
};

export const SOURCES = [
  { key: 'ui-bans', ledger: '4sd', file: 'docs/standards/ui-bans.md',
    applies: ['page'], read: ui1 },
  { key: 'ui-bans-2', ledger: '4se', file: 'docs/standards/ui-bans-2.md',
    applies: ['page', 'picture'], read: ui2 },
  { key: 'ui-bans-3', ledger: '4sh', file: 'docs/standards/ui-bans-3.md',
    applies: ['page'], read: ui3 },
  { key: 'logo', ledger: '4ta', file: 'docs/briefs/w-n-logo-bans.md',
    applies: ['logo'], read: (r) => owner('logo',
      'docs/briefs/w-n-logo-bans.md', /^## Part 3/, r) },
  { key: 'card', ledger: '4tb',
    file: 'docs/briefs/attachments/w-n-card-bans-list.md',
    applies: ['card'], read: (r) => owner('card',
      'docs/briefs/attachments/w-n-card-bans-list.md', /^100 THINGS/, r) },
  { key: 'seo', ledger: '4tc', file: 'docs/briefs/w-g-seo-geo/list.md',
    applies: ['seo'], read: (r) => owner('seo',
      'docs/briefs/w-g-seo-geo/list.md', /^100 THINGS/, r) },
];
