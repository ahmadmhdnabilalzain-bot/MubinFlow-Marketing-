// The motion graphics craft lines (skills/motion-design/craft-lines.md)
// as data: the ids a plan may cite in `motion.craft`, and the words
// the writer is told. The file is the one source; nothing is copied
// here, so a line renamed in the pack is refused in a plan at once.
import fs from 'node:fs';

const FILE = new URL('../../skills/motion-design/craft-lines.md',
  import.meta.url);
/** Most lines a plan may cite: more is a list, not a choice. */
export const MAX_CRAFT = 8;
const LINE = /^- \*\*(MG-[A-Z]\d+) ([^*]+?)\.?\*\*/;

/** Every craft line, as [{ id, title }], in file order. */
export function craftLines() {
  return fs.readFileSync(FILE, 'utf8').split('\n').flatMap((l) => {
    const m = LINE.exec(l);
    return m ? [{ id: m[1], title: m[2] }] : [];
  });
}

/** What the writer reads: the ids with their short titles. */
export function craftText() {
  const by = new Map();
  for (const { id, title } of craftLines()) {
    const g = id.slice(3, 4);
    by.set(g, [...(by.get(g) ?? []), `${id} ${title.toLowerCase()}`]);
  }
  return [`- craft: ["MG-K1", ...] up to ${MAX_CRAFT}: the craft lines of `
    + 'skills/motion-design/craft-lines.md this plan uses, each one '
    + 'visible in its numbers (type K, marks L, cards T, data D, '
    + 'interface U, joins X, easing E, grids G, plates P):',
  ...[...by.values()].map((l) => `  ${l.join('; ')}.`)].join('\n');
}

/** The reasons a `craft` list cannot stand; [] when it can. */
export function craftRefusal(craft) {
  if (!Array.isArray(craft) || craft.length === 0
    || craft.some((c) => typeof c !== 'string')) {
    return ['craft is a list of craft line ids, such as ["MG-K1"]'];
  }
  const ids = new Set(craftLines().map((l) => l.id));
  const out = [];
  if (craft.length > MAX_CRAFT) {
    out.push(`craft names ${craft.length} lines; name the ${MAX_CRAFT} `
      + 'that decided the piece');
  }
  if (new Set(craft).size !== craft.length) {
    out.push('craft names a line twice');
  }
  for (const c of craft) {
    if (!ids.has(c)) out.push(`craft line "${c}" is not in `
      + 'skills/motion-design/craft-lines.md');
  }
  return out;
}
