// One line a file of the clean pool: who tried it, who read it, who used
// it, and what is missing. For the lead, refreshed by command.
import fs from 'node:fs';
import path from 'node:path';
import { poolFiles, seenRows } from './clean-pool-entry.mjs';

export const LIST = 'docs/verification/clean-pool/pages.md';
const SHORT = 6;
/* a session by its last characters, a seat by its name */
const who = (name) => {
  if (!name) return '-';
  return name.startsWith('session_') ? name.slice(-SHORT) : name;
};

function line(rel, row) {
  const got = { tried: row?.tried?.session, read: row?.read?.session,
    used: row?.used?.looker };
  const gaps = Object.keys(got).filter((k) => !got[k]);
  const name = rel.replace(/^clean-pool\/(websites\/)?/, '');
  const did = Object.entries(got)
    .map(([k, v]) => `${k} ${who(v)}`).join('  ');
  const head = `${name}  ${did}`;
  const tail = gaps.length ? `missing: ${gaps.join(' ')}` : 'complete';
  /* a long name puts what is missing on the line below */
  return head.length + tail.length + 2 > 80 ? `${head}\n    ${tail}`
    : `${head}  ${tail}`;
}

export function listText(root) {
  const rows = new Map(seenRows(root).map((r) => [r.path, r]));
  const files = poolFiles(root).filter((f) => !f.endsWith('.gitkeep'));
  return ['# The clean pool, file by file', '',
    'Refresh: `node tools/clean-pool-entry.mjs list`. A name is the last',
    `${SHORT} characters of a session; "-" means not done.`, '',
    '```', ...files.map((f) => line(f, rows.get(f))), '```', ''].join('\n');
}

export function writeList(root) {
  fs.writeFileSync(path.join(root, LIST), listText(root));
  return LIST;
}
