// The whole studies of a sector's sites (LEDGER 5af): the guide links
// them (`../websites/<id>.md`), and a study names the store folder its
// recordings are kept in ("Store: kept <name>"), so neither is guessed.
// The concept, design, 3D, motion and picture seats get the studies
// whole, recipes included; the other seats the guides alone.
import fs from 'node:fs';
import path from 'node:path';

export const STUDIES_LEAST = 3;
export const MAKING_ROLES = ['creative-director', 'graphic-designer',
  'web-developer', 'generation-specialist', 'film-producer',
  'film-editor', 'colourist', 'compositor'];
const DIR = 'skills/taste/library/websites';
const LINK = /websites\/([a-z0-9][a-z0-9-]*)\.md/g;
// The forms the filed studies use to name their store folder.
const NAME = '`?([a-z0-9][a-z0-9-]*)';
const STORE = new RegExp([
  `Store:\\s*(?:\\*\\*)?kept\\s+${NAME}`,
  `Store:\\s*${NAME}/`,
  `Store(?:\\s+folder|d\\s+under|\\s*\\(kept)\\s+${NAME}`,
  `\\(\\d+ s, kept ${NAME}`,
].join('|'), 'i');

/** The store folder a study names, or null. */
export function storeOf(text) {
  const m = STORE.exec(String(text));
  return m?.slice(1).find(Boolean) ?? null;
}

/** The studies the guide links, in the guide's order: [{ id, rel,
 * text, store }]; `missing` names a linked study that is not filed. */
export function studiesOf(root, guideText) {
  const ids = [...new Set([...String(guideText).matchAll(LINK)]
    .map((m) => m[1]))];
  const out = [];
  const missing = [];
  for (const id of ids) {
    const rel = `${DIR}/${id}.md`;
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) { missing.push(rel); continue; }
    const text = fs.readFileSync(file, 'utf8');
    out.push({ id, rel, text, store: storeOf(text) });
  }
  return { studies: out, missing };
}

const HOUSE = /^## (Second look|Where this stands)\b/;
// a list item that ends in its count, and nothing more
const COUNT_ITEM = new RegExp('^[-*] [^\\n]*(?:\\n {2,}[^\\n]*)*?'
  + '\\b\\d+ of \\d+(?: sheets?)?\\.?$', 'i');
const SHEET_TABLE = /^\|[^\n]*\bsheets (?:made|opened)\b/i;
/** A block: a table, one list item, or a paragraph. */
const blocksOf = (lines) => lines.join('\n')
  .split(/\n\s*\n|\n(?=[-*] )/);
const isCount = (b) => SHEET_TABLE.test(b.trim())
  || (COUNT_ITEM.test(b.trim()) && /sheet/i.test(b));

/** A study without its lists of opened sheets: in "Second look" and
 * "Where this stands" only, a sheet table and a list item that is a
 * bare sheet count are left out. Every sentence stays. */
export function withoutHousekeeping(text) {
  return String(text).split(/\n(?=## )/).map((section) => {
    if (!HOUSE.test(section)) return section;
    const [head, ...body] = section.split('\n');
    return [head, ...blocksOf(body).filter((b) => !isCount(b))]
      .join('\n\n');
  }).join('\n');
}

/** Why a making seat cannot be given the studies, or null. */
export function studiesProblem({ studies, missing }) {
  if (missing.length > 0) return `the guide links a study that is not `
    + `filed: ${missing.join(', ')}`;
  return studies.length >= STUDIES_LEAST ? null
    : `the sector guide links ${studies.length} studies, a making seat `
      + `needs at least ${STUDIES_LEAST}`;
}
