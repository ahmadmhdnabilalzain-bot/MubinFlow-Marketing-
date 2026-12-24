// A page split word for word out of a tried page was tried. Its row
// names the tried page by commit and path, and git is asked: that page
// had that run filed then, and every line of the new page stands in it.
// Its title, lines that only point to pages and the names of pages
// inside a line may differ.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ask } from './clean-pool-proof.mjs';

const ROWS = 'clean-pool/entries.json';
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const NAME = /`?(?:[\w.-]+\/)*[\w-]+\.md\b`?/g;
/* "- `page.md`: what it holds", or nothing but page names */
const POINTER = /^(?:[-*] )?`[\w./-]+\.md`(?::| ?$)|^(?:`[\w./-]+\.md`\W*)+$/;

const plain = (line) => line.trim().replace(NAME, '@');

/** The lines of `text` that must stand in the tried page. */
function claims(text) {
  const lines = text.split('\n');
  const title = lines.findIndex((l) => l.startsWith('# '));
  return lines.filter((l, i) => i !== title && l.trim()
    && !POINTER.test(l.trim()));
}

/* a long line may have been wrapped onto this many */
const WRAPPED = 3;

/** The first of `mine` that does not stand in `there`, alone or joined
 * with the lines it was wrapped onto. */
function added(mine, there) {
  for (let i = 0; i < mine.length;) {
    let n = 1;
    while (n <= WRAPPED && !there.has(plain(mine.slice(i, i + n)
      .map((l) => l.trim()).join(' ')))) n += 1;
    if (n > WRAPPED) return mine[i];
    i += n;
  }
  return undefined;
}

/** The tried page at `from` and its row of then, or why not. */
function source(root, from) {
  const show = (rel) => ask(root, 'show', `${from.commit}:${rel}`, '--');
  if (!/^[0-9a-f]{40}$/.test(from.commit ?? '')
      || ask(root, 'merge-base', '--is-ancestor', from.commit,
        'HEAD') === null) return { fault: 'names no commit of this history' };
  const bytes = ask(root, 'rev-parse', `${from.commit}:${from.path}`);
  const rows = show(ROWS);
  if (bytes === null || rows === null) return { fault: 'cannot be read' };
  const raw = ask(root, 'cat-file', 'blob', bytes, { raw: true });
  const old = JSON.parse(rows).rows.find((r) => r.path === from.path);
  if (!old?.tried || old.sha256 !== sha(raw)) return { fault: 'was not tried' };
  return { old, text: raw.toString('utf8') };
}

/** Why the row's `from` does not give it the tried record, or ''. */
export function carryFault(root, rel, row) {
  const { fault, old, text } = source(root, row.from);
  const named = `carried from ${row.from.path}, which`;
  if (fault) return `${named} ${fault}`;
  if (old.tried.out !== row.tried?.out || old.runSha !== row.runSha) {
    return `${named} was tried with another run`;
  }
  const there = new Set(text.split('\n').map(plain));
  const mine = claims(fs.readFileSync(path.join(root, rel), 'utf8'));
  const strange = added(mine, there);
  if (strange) return `${named} is not the source of: ${strange.trim()}`
    + ' (not in the tried page)';
  return mine.length ? '' : `${named} gives no line of the tried page`;
}

/** The record a new row takes from `<commit>:<path>`. */
export function carriedRecord(root, spec) {
  const [commit, ...rest] = spec.split(':');
  const from = { commit: ask(root, 'rev-parse', commit), path: rest.join(':') };
  const { fault, old } = source(root, from);
  if (fault) throw new Error(`${spec}: ${fault}`);
  return { tried: { ...old.tried }, from };
}
