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

const GROUPS = { K: 'type', L: 'marks', T: 'cards', D: 'data',
  U: 'interface', X: 'joins', E: 'easing', G: 'grids', P: 'plates',
  R: 'review' };

/** What the writer reads: the groups and their id ranges; the lines
 * themselves are in the pack file the pool carries. */
export function craftText() {
  const n = new Map();
  for (const { id } of craftLines()) {
    n.set(id[3], Math.max(n.get(id[3]) ?? 0, Number(id.slice(4))));
  }
  const parts = Object.entries(GROUPS).filter(([g]) => n.has(g))
    .map(([g, w]) => `MG-${g}1 to ${g}${n.get(g)} ${w}`);
  return [`- craft: ["MG-K1", ...] up to ${MAX_CRAFT}: the craft lines of `
    + 'skills/motion-design/craft-lines.md this plan used, each one '
    + `visible in its numbers (${parts.join('; ')}).`].join('\n');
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
