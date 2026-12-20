// The card bans no machine can check (LEDGER 4tb: balance, focal
// point, taste, the look of the whole), written out for the held
// judges: the seats that approve a business kit read them with the kit.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GATES } from './card-bans.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');

/** All 100 items of the standard: [{ n, text }]. */
export function cardItems(root = ROOT) {
  const t = fs.readFileSync(path.join(root, 'docs/standards/card-bans.md'),
    'utf8').split('\n');
  const start = t.findIndex((l) => /^1\. Never fill more than/.test(l));
  const end = t.findIndex((l) => /^## Part 2/.test(l));
  const items = [];
  for (const l of t.slice(start, end)) {
    const m = /^(\d+)\.\s+(.*)$/.exec(l);
    if (m && +m[1] === items.length + 1) items.push({ n: +m[1], text: m[2] });
    else if (items.length && l.trim() && !/^\d+\. [A-Z]/.test(l)) {
      items[items.length - 1].text += ` ${l.trim()}`;
    }
  }
  return items;
}

/** The items a gate does not enforce. */
export const judgedItems = (root) => {
  const done = new Set(Object.values(GATES).flat());
  return cardItems(root).filter((i) => !done.has(i.n));
};

/** The rubric text: each judged item, one line, and the instruction. */
export const cardRubric = (root) => ['Card ban rubric (LEDGER 4tb). The '
  + 'machine gates have passed; you judge the rest. A card that commits '
  + 'any of these fails; name each number it commits:',
...judgedItems(root).map((i) => `${i.n}. ${i.text}`)].join('\n');
