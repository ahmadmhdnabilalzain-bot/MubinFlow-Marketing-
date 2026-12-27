// Where client memory meets the real order code (owner rules 4vc, 4vy):
// the order carries `clientRecord`, a delivered piece is filed in the
// client's record, results read for it are attached, and the month's
// report must state the bar. The record lives with the client's orders
// (never in this repository): `<orders folder>/client-memory/<client>`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { reportForPeriod } from './client-bar.mjs';
import { addPiece, attachResults, readRecord, writeRecord }
  from './client-record.mjs';
import { dhashOfImage } from './phash.mjs';

const ROOT = path.resolve(path.dirname(
  fileURLToPath(import.meta.url)), '../..');
const today = () => new Date().toISOString().slice(0, 10);
const IMAGE = /\.(png|jpe?g|webp)$/i;

/** The record's folder for a client, beside the folder of orders. */
export const clientDirIn = (ordersFolder, client) => path.join(
  ordersFolder, 'client-memory', String(client).replace(/[^\w.-]/g, '_'));

/** The order with its client record set (every client order has one). */
export function withClientRecord(order, orderFile) {
  const orders = path.dirname(path.dirname(path.resolve(orderFile)));
  return { ...order, clientRecord: order.clientRecord
    ?? { dir: clientDirIn(orders, order.client) } };
}

const firstLine = (s) => String(s ?? '').split(/(?<=[.!?])\s|\n/)[0]
  .trim();

/** A social piece as the record and the gate see it. `w`: the writer's
 * piece (picture idea, caption). */
export function socialPrint(order, w, id) {
  // an Arabic-only piece is remembered by its Arabic words
  const words = w.caption?.en ?? w.caption?.ar ?? '';
  // one on file with no day is filed all the same
  return { id: `${order}/${id}`, date: w.day || 'undated',
    channel: w.platform,
    format: w.kind, idea: w.idea ?? w.picture ?? '',
    hook: w.hook ?? firstLine(words), copy: words,
    ...(w.visualWorld ? { visualWorld: w.visualWorld } : {}),
    ...(w.heroDevice ? { heroDevice: w.heroDevice } : {}),
    ...(w.paletteFamily ? { paletteFamily: w.paletteFamily } : {}) };
}

/** The hashes of the pictures among `files` (a folder's file names). */
export async function hashesOf(dir, files) {
  const out = [];
  for (const f of files.filter((x) => IMAGE.test(x))) {
    const at = path.join(dir, f);
    if (fs.existsSync(at)) out.push({ name: f, hash: await dhashOfImage(at) });
  }
  return out;
}

/** The record with delivered pieces added (one already there is left
 * as it is), and the ids filed. Pure: the host keeps the record. */
export function addDelivered(record, prints) {
  let rec = record;
  const filed = [];
  for (const p of prints) {
    if (rec.pieces.some((x) => x.id === p.id)) continue;
    const { copy, ...piece } = p;
    rec = addPiece(rec, { ...piece, ...(copy ? { copy } : {}) });
    filed.push(p.id);
  }
  return { record: rec, filed };
}

/** Files delivered pieces in the client's record folder. */
export function fileDelivered(dir, prints) {
  const r = addDelivered(readRecord(dir), prints);
  writeRecord(dir, r.record);
  return r.filed;
}

const metricsOf = (r) => {
  const m = {};
  if (r.impressions > 0 && typeof r.clicks === 'number') {
    m.ctr = r.clicks / r.impressions;
  }
  if (r.clicks > 0 && typeof r.spend === 'number') m.cpc = r.spend / r.clicks;
  return m;
};

/** The record with the results read attached (per-ad rows: `variantId`
 * or `adId` is the piece's id, `impressions`, `clicks`, `spend`) to the
 * pieces they belong to, for `period` (YYYY-MM). Rows for no piece of
 * the record are returned, never guessed at. Pure. */
export function attachRows(record, rows, period) {
  let rec = record;
  const attached = []; const unmatched = [];
  for (const r of rows ?? []) {
    const id = [r.variantId, r.adId].find((x) => rec.pieces.some((p) =>
      p.id === x));
    const metrics = metricsOf(r);
    if (!id || Object.keys(metrics).length === 0) {
      unmatched.push(r.adId ?? r.variantId ?? '?');
      continue;
    }
    rec = attachResults(rec, id, { period: r.period ?? period,
      impressions: r.impressions, metrics });
    attached.push(id);
  }
  return { record: rec, attached, unmatched };
}

/** The same, on the record folder. */
export function fileResults(dir, rows, period) {
  const r = attachRows(readRecord(dir), rows, period);
  writeRecord(dir, r.record);
  return { attached: r.attached, unmatched: r.unmatched };
}

/** The approved website concept of an order as a delivered piece, or
 * why there is none. */
export function websitePiece(order, date = today()) {
  const rec = [...(order.records ?? [])].reverse().find((r) =>
    r.artifact === 'website-concept' && r.files?.length > 0);
  const picked = (order.picks ?? []).at(-1)?.pick;
  if (!rec || !picked) return { why: 'no picked website concept on the '
    + 'order' };
  // an order files its documents from the repository root
  const f = path.resolve(ROOT, rec.files[0]);
  let doc;
  try { doc = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {
    return { why: `the concept document ${rec.files[0]} is unreadable` };
  }
  const c = (doc.body ?? doc).landingConcepts?.find((x) => x.id === picked
    && x.status === 'approved');
  if (!c?.distinct) return { why: `concept ${picked} has no distinct record` };
  return { piece: { id: `${order.orderId}/website-${picked}`, date,
    channel: 'website', format: c.distinct.structure ?? 'website',
    idea: c.distinct.idea, hook: c.headline ?? c.distinct.name,
    visualWorld: c.distinct.visualWorld, heroDevice: c.distinct.heroDevice,
    paletteFamily: c.distinct.paletteFamily } };
}

// the point of "vs." or "approx." ends no sentence
const SENTENCE_END = new RegExp('\\\\n|\\n|(?<!\\b(?:vs|approx|e\\.g|i\\.e|'
  + 'incl|cf))[.!?;](?=\\s|")');

/** What the month's report lacks of the bar: each channel and metric
 * with results must be named with its verdict. [] with no results. */
export function barFaultsOf(record, text, period) {
  const lines = reportForPeriod(record, period);
  // one sentence or line must hold the channel, the metric and its
  // verdict; a filed body is JSON, where a new line is written \n
  const said = String(text ?? '').toLowerCase().split(SENTENCE_END);
  const verdict = /\bbeaten\b|\blevel\b|no bar|no earlier figure/;
  return lines.filter((l) => {
    const [ch, k] = l.split(': ')[0].split(' ');
    return !said.some((t) => t.includes(ch) && t.includes(k)
      && verdict.test(t));
  }).map((l) => `the report does not state the bar for ${l.split(': ')[0]}`
    + `: it must say whether last period's figure was beaten (${l})`);
}

export function reportBarFaults(order, text, period) {
  const c = order?.clientRecord;
  return c?.dir ? barFaultsOf(readRecord(c.dir), text, period) : [];
}
