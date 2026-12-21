// `screens <order.json> --assets <assets.json>`: records the product
// screens in a list on the order as `screenAssets`, so the card sheet,
// the expansion and the build find them. The signed intake is never
// written. No model call. Logged in the job's history like `material`.
import fs from 'node:fs';
import path from 'node:path';
import { logEvent, openMakeHost, refuse } from './make-util.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';

const IMAGE = /\.(png|jpe?g|webp)$/i;
const ID = /^[a-z0-9][a-z0-9-]*$/;

/** Whether a path is a picture inside the repository, links followed. */
function inside(file, root) {
  if (!IMAGE.test(file) || !fs.existsSync(path.resolve(root, file))) {
    return false;
  }
  const real = fs.realpathSync(path.resolve(root, file));
  return real.startsWith(fs.realpathSync(root) + path.sep);
}

/** Why one entry cannot stand on the order; [] when it can. */
function entryFaults(a, live, root) {
  if (!ID.test(String(a?.id ?? '')) || !a.product || !a.file) {
    return [`screens: "${a?.id ?? '?'}" needs an id, a product and a file`];
  }
  const out = [];
  if (!live.includes(a.product)) {
    out.push(`screens: ${a.id}: "${a.product}" is not a live product of `
      + `the order (${live.join(', ') || 'none signed'})`);
  }
  if (!inside(a.file, root)) {
    out.push(`screens: ${a.id}: no picture inside the repository at `
      + `"${a.file}"`);
  }
  return out;
}

/** Why a list cannot be recorded; [] when it can. */
export function assetFaults(rows, live, root = process.cwd()) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return ['screens: the list names no screen'];
  }
  const ids = rows.map((r) => r?.id);
  const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
  return [...rows.flatMap((a) => entryFaults(a, live, root)),
    ...twice.map((id) => `screens: "${id}" is listed twice`)];
}

function readList(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
    return { why: `screens: no readable list: ${e.message.slice(0, 100)}` };
  }
}

export async function screensCommand(file, opts, deps) {
  if (typeof opts.assets !== 'string') {
    return refuse(['screens needs --assets <assets.json>']);
  }
  const rows = readList(opts.assets);
  if (rows?.why) return refuse([rows.why]);
  const order = deps.read(file);
  const why = assetFaults(rows, suiteRecordOf(order)?.live ?? []);
  if (why.length > 0) return refuse(why);
  const next = rows.map(({ id, product, file: f }) => ({ id, product,
    file: path.relative(process.cwd(), path.resolve(f)) }));
  if (JSON.stringify(order.screenAssets) === JSON.stringify(next)) {
    console.log('SCREENS unchanged: the order already records them');
    return undefined;
  }
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'agent', id: 'lead' }, 'order-file',
      undefined, 'screens-assets', `${next.length} product screens `
      + 'recorded on the order');
    deps.write(file, { ...order, screenAssets: next });
  } finally { await w.close(); }
  console.log(`SCREENS ${next.length}: ${next.map((a) => a.id).join(', ')}`);
  return undefined;
}
