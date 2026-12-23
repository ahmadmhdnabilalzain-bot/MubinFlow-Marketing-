// A set its owner refused is never used again. Its filed answers and
// pieces are moved aside (nothing is deleted), so no retry takes them up,
// and its words are written down for the client, so no order, under any
// id, may keep the same words again.
import fs from 'node:fs';
import path from 'node:path';

const listOf = (base, c) => path.join(base, 'pieces', c,
  'refused-words.json');

const bare = (t) => String(t).toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** The lines a piece says: its captions and its headlines. */
const linesOf = (w) => [...Object.values(w.caption ?? {}),
  ...[w.design?.copy, ...w.design?.slides ?? []]
    .flatMap((f) => Object.values(f ?? {}).map((x) => x?.headline))]
  .filter((x) => typeof x === 'string' && x.trim()).map(bare);

const read = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
};

/** The words of `w` that stand in a refused set of this client. */
export function refusedWords(base, client, w) {
  const no = new Set(read(listOf(base, client)));
  return linesOf(w).filter((x) => no.has(x));
}

const aside = (dir) => {
  if (!fs.existsSync(dir)) return;
  let n = 1;
  while (fs.existsSync(`${dir}.refused-${n}`)) n += 1;
  fs.renameSync(dir, `${dir}.refused-${n}`);
};

/** Retires the set of order `o`: `jobFolder` is the order's job folder,
 * where its paid answers are filed. */
export function refuseSet({ base, client, order, jobFolder }) {
  const dir = path.join(base, 'pieces', client, order);
  const pieces = fs.existsSync(dir) ? fs.readdirSync(dir)
    .filter((f) => /^p\d+(\.held)?\.json$/.test(f))
    .map((f) => read(path.join(dir, f))).map((x) => x.w ?? x) : [];
  const all = [...new Set([...read(listOf(base, client)),
    ...pieces.flatMap(linesOf)])];
  fs.mkdirSync(path.dirname(listOf(base, client)), { recursive: true });
  fs.writeFileSync(listOf(base, client), JSON.stringify(all));
  aside(dir);
  aside(path.join(jobFolder, 'words'));
}
