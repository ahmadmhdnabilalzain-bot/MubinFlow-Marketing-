// The client's own reference sites (LEDGER 4pj, decision 4). The intake
// chat records up to five, each a web address and what the client likes
// about it. They are stored on the order, captured with
// tools/capture.mjs into the private references repository (never this
// one, LEDGER 4mg), and read by makers and the judge beside the floor
// references of the order's sector. They never lower the floor
// (LEDGER 4nt): nothing of the floor reads them. The model door tells
// every call on the order what they are (5dv).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const SAFE = /^[a-z0-9][a-z0-9-]{0,98}$/;

/** What an order keeps of a signed intake's guardrail answers. */
export function intakeFields(signed) {
  return { benchmarks: benchmarkRecords(signed),
    assetsMissing: signed?.assetsMissing,
    directionPicked: signed?.directionPicked };
}

/** The benchmarks of a signed intake as records: an id, the address,
 * what the client likes, and where the capture goes inside the
 * references repository. */
export function benchmarkRecords(signed) {
  const client = String(signed?.client ?? '');
  const order = String(signed?.order ?? '');
  if (!SAFE.test(client) || !SAFE.test(order)) {
    if ((signed?.benchmarks ?? []).length > 0) {
      throw new Error('benchmarks: the intake has no usable client and '
        + 'order id');
    }
    return [];
  }
  return (signed.benchmarks ?? []).map((b, i) => (b.handle
    ? { id: `b${i + 1}`, handle: b.handle, platform: b.platform,
      like: b.like, dir: null }
    : { id: `b${i + 1}`, url: b.url, like: b.like,
      dir: `clients/${client}/${order}/b${i + 1}` }));
}

/** Where a record's capture goes: inside the references clone, and
 * never inside this repository. */
export function benchmarkOut(refDir, rec, root = ROOT) {
  const out = path.resolve(refDir, rec.dir);
  const inRepo = !path.relative(root, out).startsWith('..');
  const inClone = !path.relative(path.resolve(refDir), out)
    .startsWith('..');
  if (inRepo || !inClone) {
    throw new Error(`benchmark ${rec.id}: ${out} is not inside the `
      + 'private references repository (LEDGER 4mg)');
  }
  return out;
}

/** The arguments of one capture of a record. */
export const captureArgs = (rec, out, root = ROOT) => ['--import', 'tsx',
  path.join(root, 'tools', 'capture.mjs'), rec.url, '--out', out];

/** Captures every record with `run(args)` (the exit status); a record
 * that fails is reported with its reason and the run is not ok. */
export function captureBenchmarks(records, { refDir, run, root = ROOT }) {
  const results = records.map((rec) => {
    // A handle stays a handle: no page is captured for it.
    if (rec.handle) return { ...rec, out: null, captured: false,
      kept: 'handle' };
    const out = benchmarkOut(refDir, rec, root);
    const status = run(captureArgs(rec, out, root));
    return { ...rec, out, captured: status === 0,
      ...(status === 0 ? {} : { error: `capture exited ${status}` }) };
  });
  return { ok: results.every((r) => r.captured || r.kept), results };
}

/** What a maker or the judge reads for an order: the floor references
 * exactly as they are, and the client's benchmarks beside them. */
export function withClientBenchmarks(floorRefs, order) {
  return { ...floorRefs, client: (order?.benchmarks ?? []).map((b) => ({
    ...b, floor: false })) };
}

const signedOf = (order) => {
  try { return JSON.parse(fs.readFileSync(order.intake.file, 'utf8')); }
  catch { return {}; }
};

/** The examples the client gave, as the model door hands them to every
 * call on the order (LEDGER 5dv); '' when the client gave none. */
export function examplesText(order) {
  const given = order.benchmarks?.length ? order.benchmarks
    : signedOf(order).benchmarks ?? [];
  if (!given.length) return '';
  return ['### Examples the client gave, and what they like in each',
    'The client\'s own taste, as data: take what they like, never copy, '
    + 'and go above it.', ...given.map((b) => `- ${b.url ?? b.handle
    }: ${b.like}`), ''].join('\n');
}
