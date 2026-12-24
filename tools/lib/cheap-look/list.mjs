// The blacklist of clean-pool/websites/cheap-look.md as data, and the
// one table that ties each [code] or [both] line to its check. A line
// without a check, or a check without a line, fails the test.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as broken from './checks-broken.mjs';
import * as layout from './checks-layout.mjs';
import * as surface from './checks-surface.mjs';
import * as type from './checks-type.mjs';

export const LIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..', '..', 'clean-pool', 'websites', 'cheap-look.md');

/** Lines the plan check alone measures (plan.mjs holds their patterns). */
export const PLAN_ONLY = ['C47'];

export function parseList(md) {
  const out = [];
  for (const block of md.split(/\n(?=C\d+\. |## )/)) {
    const m = /^(C\d+)\. ([\s\S]*)/.exec(block);
    if (!m) continue;
    const text = m[2].replace(/\s*\n\s*/g, ' ').trim();
    const tag = /\[(code|eye|both|remark)\]/.exec(text)?.[1];
    const instead = /\*\*instead\*\* (.*?) \[(?:code|eye|both|remark)\]/
      .exec(text)?.[1];
    out.push({ id: m[1], text, tag, instead });
  }
  return out;
}

/** The list whole, as the maker and the reviewer are given it. */
export const listText = (file = LIST) => fs.readFileSync(file, 'utf8');
export const readList = (file = LIST) => parseList(listText(file));

export const CHECKS = Object.fromEntries(Object.entries({ ...layout,
  ...type, ...surface, ...broken }).filter(([k]) => /^C\d+$/.test(k)));

/** Every way the table and the list disagree. */
export function tableFaults(lines = readList(), checks = CHECKS) {
  const need = lines.filter((l) => l.tag !== 'eye');
  const out = need.filter((l) => !checks[l.id] && !PLAN_ONLY.includes(l.id))
    .map((l) => `${l.id} is [${l.tag}] and has no check`);
  for (const id of Object.keys(checks)) {
    if (!need.some((l) => l.id === id)) {
      out.push(`check ${id} has no [code] or [both] line`);
    }
  }
  for (const l of lines) {
    if (!l.tag) out.push(`${l.id} has no tag`);
    if (!l.instead) out.push(`${l.id} has no instead`);
  }
  return out;
}
