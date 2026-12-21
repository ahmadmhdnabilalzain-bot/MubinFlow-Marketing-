// What the assembler checks for cursor-piece: the tune values are the
// cursor's own settings (its schema), and no colour is beige (the owner's
// bans keep it off). Each refusal names what is allowed.
import path from 'node:path';
import { isBeige } from './checks.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..', '..', '..');
const lib = (f) => import(path.join(root, `packages/cursor-library/src/${f}`));

export async function cursorFaults(d, props) {
  const { marketingCursorById } = await lib('cursors/index.ts');
  const sch = await lib('schema.ts');
  let def;
  try { def = marketingCursorById(String(props.cursor)); } catch {
    return [`${d.id}: "${props.cursor}" is not one of the 41 cursors`];
  }
  const tune = props.tune ?? {};
  const schema = sch.marketingCursorSchemaFor(def);
  const keys = schema.controls.map((c) => c.key).filter((k) => k !== 'paused');
  const out = [];
  if (typeof tune !== 'object' || Array.isArray(tune)) {
    return [`${d.id}: tune must be an object`];
  }
  try {
    sch.marketingCursorNormalise(schema, tune);
    if ('paused' in tune) throw new Error('unknown setting: paused');
  } catch (e) {
    out.push(`${d.id}: tune: ${e.message}; ${def.id} takes ${keys.join(', ')}`);
  }
  for (const [k, v] of Object.entries(tune)) {
    if (/^colour\d$/.test(k) && typeof v === 'string' && isBeige(v)) {
      out.push(`${d.id}: ${k} ${v} is beige or cream, which the design `
        + 'bans keep off; name a grey or a colour of the brand');
    }
  }
  return out;
}
