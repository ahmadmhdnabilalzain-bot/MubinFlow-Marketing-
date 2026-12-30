// Long prop lists of the block catalogue (LEDGER 4vc, 4vb): a block's
// line holds what it is and where its props are. A prop with more than
// LONG_ENUM values, and every prop of a block whose list passes MOVE_AT
// characters, are written under "Long prop lists" after the blocks, one
// section a block. A value outside a listed one is refused with the
// section named, so nothing is guessed.
export const LONG_ENUM = 8;
export const MOVE_AT = 100;
/** Where a block's long props are written. */
export const enumsRef = (id) => `"Long prop lists", ${id}`;

/** Prop sets many blocks carry whole: a block that has every prop of a
 * set with these defaults lists the set's name for them (`+shader`,
 * `+micro`); the segment says what each name stands for. */
export const PROP_SETS = {
  '+shader': ['speed:number=1', 'scale:number=1', 'intensity:number=1',
    'maxDpr:number=1.5', 'colour1:string="#3a2f6b"',
    'colour2:string="#d9822b"'],
  '+micro': ['lang:en|ar="en"', 'tune:object={}'] };

const longOf = (v) => Array.isArray(v.enum) && v.enum.length > LONG_ENUM;
const entries = (d) => Object.entries(d.props?.properties ?? {});
const valueOf = (v) => (v.enum ? v.enum.join('|') : v.type);
const full = ([k, v]) => `${k}:${valueOf(v)}=${JSON.stringify(v.default)}`;
const stubbed = (d) => ([k, v]) => (longOf(v)
  ? `${k}:<one of the ${v.enum.length} slugs in ${enumsRef(d.id)}>=${
    JSON.stringify(v.default)}` : full([k, v]));

/** A block's props written out, sets by their names, long enums by a
 * pointer; a block over MOVE_AT characters has all its props in its
 * section (`moved`). */
function parts(d) {
  const lines = entries(d).map(stubbed(d));
  const used = Object.entries(PROP_SETS).filter(([, set]) =>
    set.every((l) => lines.includes(l)));
  const out = lines.filter((l) => !used.some(([, set]) => set.includes(l)));
  const text = [...out, ...used.map(([n]) => n)].join(', ');
  return { text, moved: text.length > MOVE_AT };
}

/** The props part of a block's line. */
export function propsText(d) {
  const { text, moved } = parts(d);
  return moved ? `<${entries(d).length} props in ${enumsRef(d.id)}>`
    : text || 'none';
}

/** Whether a block has a section in the file. */
export const hasSection = (d) => parts(d).moved
  || entries(d).some(([, v]) => longOf(v));

/** `faults` of validateValue for block `d`, each refusal of a value
 * that is in a section naming the section, so none is guessed. */
export function withEnumRef(d, faults) {
  const moved = parts(d).moved;
  const long = new Set(entries(d).filter(([, v]) => longOf(v))
    .map(([k]) => k));
  return faults.map((f) => {
    const m = /^[\w-]+\.props\.(\w+): not one of the listed values$/
      .exec(f);
    return m && (moved || long.has(m[1])) ? `${f} (the slugs are in ${
      enumsRef(d.id)})` : f;
  });
}

const wrapList = (head, items, sep) => {
  const lines = [];
  let line = head;
  for (const s of items) {
    const next = line === head ? `${head} ${s}` : `${line}${sep} ${s}`;
    if (next.length > 78) { lines.push(`${line}${sep}`); line = `  ${s}`; }
    else line = next;
  }
  lines.push(line);
  return lines;
};

/** A prop line wrapped at the line limit; an enum too long for a line
 * gets a space round each `|`. */
const wrapText = (text) => {
  const words = text.replace(/,(?=["{\[])/g, ', ')
    .replace(/\S{60,}/g, (t) => t.replace(/\|/g, ' | ')).split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if (line && line.length + 1 + w.length > 78) {
      lines.push(line); line = `  ${w}`;
    } else line = line ? `${line} ${w}` : w;
  }
  lines.push(line);
  return lines;
};

/** The long lists: a section per block with props to list. */
export function enumsText(blocks) {
  const out = ['## Long prop lists', ''];
  for (const d of [...blocks].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    if (!hasSection(d)) continue;
    out.push(`### ${d.id}`, '');
    const moved = parts(d).moved;
    for (const [k, v] of entries(d)) {
      if (!moved && !longOf(v)) continue;
      if (longOf(v)) {
        out.push(...wrapList(`- ${k}:${v.type}=${JSON.stringify(
          v.default)}, one of (${v.enum.length}):`, v.enum, ','));
      } else out.push(...wrapText(`- ${full([k, v])}`));
    }
    out.push('');
  }
  return `${out.join('\n').trimEnd()}\n`;
}
