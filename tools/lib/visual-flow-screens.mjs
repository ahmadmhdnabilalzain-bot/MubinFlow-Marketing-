// `screens <order.json> --assets <assets.json>`: records product screens
// on the order as `screenAssets`, each { id, product, file } (file from
// the repository root), which the card sheet and the preview read. It
// never writes the signed intake. Entries are matched by id; a repeat
// changes nothing. No model call. One line in the job's history.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logEvent, openMakeHost, refuse } from './make-util.mjs';
import { STATUS, slotTable } from './concept-slots.mjs';

const ROOT = fs.realpathSync(path.resolve(path.dirname(
  fileURLToPath(import.meta.url)), '../..'));
const text = (v) => typeof v === 'string' && v.trim() !== '';

/** The real path of a file from the repository root, or why not. */
function fileIn(named) {
  const abs = path.resolve(ROOT, named);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
    return { why: `no file ${named}` };
  }
  const rel = path.relative(ROOT, fs.realpathSync(abs));
  return rel.startsWith('..') || path.isAbsolute(rel)
    ? { why: `${named} is outside the repository` }
    : { file: path.relative(ROOT, abs).split(path.sep).join('/') };
}

/** One row checked: the entry to record, or why it is refused. */
function entryOf(row, live) {
  if (![row?.id, row?.product, row?.file].every(text)) {
    return { why: `${row?.id ?? '?'} needs id, product and file` };
  }
  if (!live.includes(row.product)) {
    return { why: `${row.id}: ${row.product} is not a live product of `
      + `the order (${live.join(', ') || 'none'})` };
  }
  const got = fileIn(row.file);
  return got.why ? { why: `${row.id}: ${got.why}` }
    : { entry: { id: row.id, product: row.product, file: got.file } };
}

/** The entries of an assets list, or every reason to refuse it. */
export function screenEntries(listFile, live) {
  let rows;
  try { rows = JSON.parse(fs.readFileSync(listFile, 'utf8')); } catch (e) {
    return { why: [`screens: no readable ${listFile}: ${
      e.message.slice(0, 100)}`] };
  }
  if (!Array.isArray(rows) || rows.length === 0) {
    return { why: [`screens: ${listFile} lists no screen`] };
  }
  const got = rows.map((r) => entryOf(r, live));
  const why = got.filter((g) => g.why).map((g) => `screens: ${g.why}`);
  const ids = got.flatMap((g) => (g.entry ? [g.entry.id] : []));
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) {
    why.push(`screens: ${id} is listed twice`);
  }
  return why.length > 0 ? { why } : { entries: got.map((g) => g.entry) };
}

/** The order's screens with `add` laid over them by id. */
function merged(have, add) {
  const by = new Map(have.map((a) => [a.id, a]));
  for (const a of add) by.set(a.id, a);
  return [...by.values()];
}

const liveProducts = (order) => slotTable(order).products
  .filter((p) => p.mark === STATUS.live).map((p) => p.name);

async function record(file, order, screenAssets, listFile, deps) {
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'agent', id: 'lead' }, 'order-file',
      undefined, `screens-${screenAssets.length}`, `${screenAssets.length} `
      + `product screens on the order, from ${path.basename(listFile)}`);
    deps.write(file, { ...order, screenAssets });
  } finally { await w.close(); }
}

export async function screensCommand(file, opts, deps) {
  if (typeof opts.assets !== 'string') {
    return refuse(['screens needs --assets <assets.json>']);
  }
  const order = deps.read(file);
  const got = screenEntries(opts.assets, liveProducts(order));
  if (got.why) return refuse(got.why);
  const have = order.screenAssets ?? [];
  const next = merged(have, got.entries);
  if (JSON.stringify(next) === JSON.stringify(have)) {
    console.log('SCREENS unchanged: all are already on the order');
    return;
  }
  await record(file, order, next, opts.assets, deps);
  console.log(`SCREENS ${next.length}: ${next.map((a) => a.id).join(', ')}`);
}
