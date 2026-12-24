// The logos of rivals the client gave at intake ("logos of rivals we
// must not look like"), for the look-alike check of a symbol. They sit
// in the order's own `rivals/` folder. A file that cannot be read as a
// picture stops the order rather than going unchecked.
import fs from 'node:fs';
import path from 'node:path';

const VEC = await import(new URL(
  '../../packages/vectorise/src/index.ts', import.meta.url).href);

export async function rivalPictures(orderDir) {
  const dir = path.join(orderDir, 'rivals');
  if (!fs.existsSync(dir)) return [];
  return Promise.all(fs.readdirSync(dir).sort().map(async (name) => ({
    id: `rival ${name}`,
    shapes: await VEC.pictureShapes(fs.readFileSync(path.join(dir, name))) })));
}

/** `symbols` with the rivals of this order added. */
export async function withRivals(symbols, orderDir) {
  if (!symbols) return symbols;
  const found = await rivalPictures(orderDir);
  return { ...symbols, rivals: [...symbols.rivals ?? [], ...found] };
}
