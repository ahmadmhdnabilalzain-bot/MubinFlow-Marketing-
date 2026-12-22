// `screens <order.json> --assets <assets.json> [--captured <date>
// --source <text> --allowed-by <line>]`: records the product screens in a
// list on the order as `screenAssets` (with the flags, also as captures the
// agency made, `agencyCaptures`), so the card sheet,
// the expansion and the build find them. The signed intake is never
// written. No model call. Logged in the job's history like `material`.
import crypto from 'node:crypto';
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

const PERMISSION = /^(LEDGER \d[a-z]+\b|client: \S)/;

/** The capture facts of the flags, {} when none is given, or why they
 * cannot stand: all three, or none. */
function captureFacts(opts) {
  const facts = { source: opts.source, date: opts.captured,
    allowedBy: opts['allowed-by'] };
  if (Object.values(facts).every((v) => v === undefined)) return {};
  const whole = /^\d{4}-\d{2}-\d{2}$/.test(String(facts.date))
    && typeof facts.source === 'string'
    && PERMISSION.test(String(facts.allowedBy));
  return whole ? { facts } : { why: 'screens: captures need --captured '
    + '<YYYY-MM-DD>, --source <text> and --allowed-by "LEDGER <id>" or '
    + '"client: <line>"' };
}

/** What the order keeps of screens the agency captured. */
const capturesOf = (rows, facts) => rows.map(({ file }) => ({ file,
  sha256: crypto.createHash('sha256').update(fs.readFileSync(file))
    .digest('hex'), ...facts }));

export async function screensCommand(file, opts, deps) {
  if (typeof opts.assets !== 'string') {
    return refuse(['screens needs --assets <assets.json>']);
  }
  const rows = readList(opts.assets);
  if (rows?.why) return refuse([rows.why]);
  const order = deps.read(file);
  const why = assetFaults(rows, suiteRecordOf(order)?.live ?? []);
  const captured = captureFacts(opts);
  if (captured.why) why.push(captured.why);
  if (why.length > 0) return refuse(why);
  const next = rows.map(({ id, product, file: f, demo }) => ({ id, product,
    file: path.relative(process.cwd(), path.resolve(f)),
    ...(demo === true ? { demo } : {}) }));
  const kept = captured.facts && { agencyCaptures:
    capturesOf(next, captured.facts) };
  const after = { ...order, screenAssets: next, ...kept };
  if (JSON.stringify(order) === JSON.stringify(after)) {
    console.log('SCREENS unchanged: the order already records them');
    return undefined;
  }
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'agent', id: 'lead' }, 'order-file',
      undefined, 'screens-assets', `${next.length} product screens `
      + 'recorded on the order');
    deps.write(file, after);
  } finally { await w.close(); }
  console.log(`SCREENS ${next.length}: ${next.map((a) => a.id).join(', ')}`);
  return undefined;
}
