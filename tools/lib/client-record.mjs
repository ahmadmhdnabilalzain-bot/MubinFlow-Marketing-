// The client record (client memory, owner rule 4vc): one file per
// client, kept with the client's orders and never in this repository.
// Each delivered piece is a fingerprint (the big idea, hook or headline,
// visual world, hero device, palette family, format, channel, date),
// the perceptual hash of each picture and key frame, and the results
// read for it when they exist. Its summary joins every order's context.
import fs from 'node:fs';
import path from 'node:path';
import { encode } from 'gpt-tokenizer';

export const RECORD_FILE = 'client-record.json';
export const SUMMARY_MONTHS = 12;
export const SUMMARY_TOKENS = 1500;

const FIELDS = ['id', 'date', 'channel', 'format', 'idea', 'hook'];
const DAY = /^\d{4}-\d{2}-\d{2}$/;
export const tokensOf = (s) => encode(s).length;

/** The record held in `dir`; an empty one when the client is new. */
export function readRecord(dir) {
  const f = path.join(dir, RECORD_FILE);
  if (!fs.existsSync(f)) return { version: 1, pieces: [] };
  const r = JSON.parse(fs.readFileSync(f, 'utf8'));
  return { version: 1, pieces: Array.isArray(r.pieces) ? r.pieces : [],
    ...(Array.isArray(r.channels) ? { channels: r.channels } : {}),
    ...(typeof r.lessonsText === 'string'
      ? { lessonsText: r.lessonsText } : {}) };
}

export function writeRecord(dir, record) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, RECORD_FILE),
    `${JSON.stringify(record, null, 2)}\n`);
}

/** Why a piece cannot be filed; [] when it can. */
export function pieceProblems(p) {
  const out = FIELDS.filter((k) => typeof p?.[k] !== 'string'
    || p[k].trim() === '').map((k) => `piece: ${k} is empty`);
  if (p?.date && p.date !== 'undated' && !DAY.test(p.date)) {
    out.push('piece: date is not YYYY-MM-DD');
  }
  for (const x of p?.pictures ?? []) {
    if (!/^[0-9a-f]{16}$/.test(x?.hash ?? '')) {
      out.push(`piece: picture ${x?.name ?? '?'} has no 16-digit hash`);
    }
  }
  return out;
}

/** The record with a delivered piece added (a new object). */
export function addPiece(record, piece) {
  const bad = pieceProblems(piece);
  if (bad.length > 0) throw new Error(bad.join('; '));
  if (record.pieces.some((p) => p.id === piece.id)) {
    throw new Error(`piece ${piece.id} is already in the record`);
  }
  return { ...record, pieces: [...record.pieces,
    { pictures: [], ...piece }] };
}

/** The record with the results read for a piece: `{ period: 'YYYY-MM',
 * impressions?, metrics: { ctr: 0.012, ... } }`. */
export function attachResults(record, id, results) {
  if (!record.pieces.some((p) => p.id === id)) {
    throw new Error(`piece ${id} is not in the record`);
  }
  return { ...record, pieces: record.pieces.map((p) => (p.id === id
    ? { ...p, results } : p)) };
}

const monthsBefore = (now, n) => {
  const d = new Date(`${now}T00:00:00Z`);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - n);
  // a month-end stays in its month (31 March less a month is 28 February)
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0))
    .getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d.toISOString().slice(0, 10);
};

/** The pieces of the last `months` months, newest first, and how many
 * older ones there are. */
export function windowOf(record, now, months = SUMMARY_MONTHS) {
  const from = monthsBefore(now, months);
  const sorted = [...record.pieces].sort((a, b) => (a.date < b.date ? 1
    : a.date > b.date ? -1 : 0));
  return { recent: sorted.filter((p) => p.date >= from),
    older: sorted.filter((p) => p.date < from).length };
}

const pct = (k, v) => (/^(ctr|rate)/.test(k)
  ? `${(v * 100).toFixed(2)}%` : String(v));

function resultsText(r) {
  if (!r?.metrics) return 'results: not read yet';
  return `results (${r.period}): ${Object.entries(r.metrics)
    .map(([k, v]) => `${k} ${pct(k, v)}`).join(', ')}`;
}

/** One piece as a line of the history. */
export function pieceLine(p) {
  return `${p.date} ${p.channel}/${p.format} [${p.id}] idea: ${p.idea}; `
    + `hook: ${p.hook}; world: ${p.visualWorld ?? 'not set'}; hero: ${
    p.heroDevice ?? 'not set'}; palette: ${p.paletteFamily ?? 'not set'}; `
    + resultsText(p.results);
}

/** The listed history: the last 12 months newest first, cut from the
 * oldest end until it fits `maxTokens`; whatever is cut or older is
 * counted, not listed. */
export function summaryText(record, now, o = {}) {
  const max = o.maxTokens ?? SUMMARY_TOKENS;
  const { recent, older } = windowOf(record, now, o.months);
  const lines = recent.map(pieceLine);
  const head = (n, cut) => `Earlier work for this client: ${record.pieces
    .length} piece(s); ${n} listed below, newest first${cut + older > 0
    ? `; ${cut + older} older piece(s) counted, not listed` : ''}.`;
  while (lines.length > 0 && tokensOf([head(lines.length,
    recent.length - lines.length), ...lines].join('\n')) > max) {
    lines.pop();
  }
  if (record.pieces.length === 0) {
    return 'Earlier work for this client: none (a new client).';
  }
  return [head(lines.length, recent.length - lines.length),
    ...lines].join('\n');
}

/** The record with one channel's figures for a period, read from the
 * daily readings (the one source the dashboard reads too): `metrics`
 * are rates per 30 days. Set again, the period's figures are replaced. */
export function setChannelFigures(record, period, channel, metrics) {
  const rest = (record.channels ?? []).filter((c) => !(c.period === period
    && c.channel === channel));
  return { ...record, channels: [...rest, { period, channel, metrics }] };
}
