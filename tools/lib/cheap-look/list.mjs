// The C lines of clean-pool/websites/blacklist/ as data, and the
// one table that ties each [code] or [both] line to its check. A line
// without a check, or a check without a line, fails the test.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as broken from './checks-broken.mjs';
import * as layout from './checks-layout.mjs';
import * as surface from './checks-surface.mjs';
import * as type from './checks-type.mjs';
import * as visit from './checks-visit.mjs';

export const LIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..', '..', 'clean-pool', 'websites', 'blacklist');

/** Lines the plan check alone measures (plan.mjs holds their patterns). */
export const PLAN_ONLY = ['C47'];

export function parseList(md) {
  const out = [];
  for (const block of md.split(/\n(?=[BC]\d+\. |#{1,2} )/)) {
    const m = /^([BC]\d+)\. ([\s\S]*)/.exec(block);
    if (!m) continue;
    const text = m[2].replace(/\s*\n\s*/g, ' ').trim();
    const tag = /\[(code|eye|both|remark)\]/.exec(text)?.[1];
    const instead = /\*\*instead\*\* (.*?) \[(?:code|eye|both|remark)\]/
      .exec(text)?.[1];
    // an untagged B line is a rule of the work, not of the piece
    if (tag || m[1][0] === 'C') out.push({ id: m[1], text, tag, instead });
  }
  return out;
}

/** The C lines of every page in the folder, whole, in number order. */
function gather(dir) {
  const found = fs.readdirSync(dir).filter((f) => f.endsWith('.md'))
    .flatMap((f) => fs.readFileSync(path.join(dir, f), 'utf8')
      .split(/\n(?=[BC]\d+\. |#{1,2} )/))
    .map((b) => b.trimEnd()).filter((b) => /^[BC]\d+\. /.test(b));
  if (!found.length) throw new Error(`no C line in ${dir}`);
  const n = (b) => Number(/^[BC](\d+)/.exec(b)[1]) + (b[0] === 'C' ? 1000 : 0);
  return `${found.sort((x, y) => n(x) - n(y)).join('\n')}\n`;
}

/** The list whole, as the maker and the reviewer are given it. */
export const listText = (from = LIST) => (fs.statSync(from).isDirectory()
  ? gather(from) : fs.readFileSync(from, 'utf8'));
export const readList = (from = LIST) => parseList(listText(from));

export const CHECKS = Object.fromEntries(Object.entries({ ...layout,
  ...type, ...surface, ...broken, ...visit })
  .filter(([k]) => /^[BC]\d+$/.test(k)));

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
