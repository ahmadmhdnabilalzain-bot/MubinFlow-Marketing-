// Rate-card row check: source, date read, SHA-256, expiry, and no
// empty price without [unverified]. Usage:
//   node check-rate-card-rows.mjs rows.json [--today YYYY-MM-DD]
// rows.json: array of {row, price, unverified, source, dateRead,
// sha256, expiry}. Exit 0 = every row passes; 1 = findings printed.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const DAY = 86400000;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const HEX = /^[0-9a-f]{64}$/i;

const blank = (v) => v === undefined || v === null || `${v}`.trim() === "";
const day = (s) => (ISO.test(s) ? Date.parse(`${s}T00:00:00Z`) : NaN);

function priceFindings(r) {
  const empty = blank(r.price);
  if (empty && r.unverified !== true) {
    return ["empty price without [unverified]"];
  }
  if (empty && blank(r.reason)) return ["unverified row has no reason"];
  return [];
}

function dateFindings(r, today) {
  const out = [];
  const read = day(r.dateRead);
  if (Number.isNaN(read)) return ["date read missing or not YYYY-MM-DD"];
  if (read > today) out.push("date read is in the future");
  if (day(r.expiry) !== read + 30 * DAY) {
    out.push("expiry is not date read + 30 days");
  } else if (day(r.expiry) < today) {
    out.push("expired: treat as unreadable, price stays empty");
  }
  return out;
}

export function checkRow(r, today) {
  const out = [];
  if (blank(r.source)) out.push("source missing");
  if (!HEX.test(`${r.sha256 ?? ""}`)) out.push("SHA-256 missing or invalid");
  return [...out, ...dateFindings(r, today), ...priceFindings(r)];
}

export function checkRows(rows, today) {
  return rows.flatMap((r, i) =>
    checkRow(r, today).map((f) => `${r.row ?? `#${i + 1}`}: ${f}`));
}

function main(argv) {
  const t = argv.indexOf("--today");
  const todayText =
    t > -1 ? argv[t + 1] : new Date().toISOString().slice(0, 10);
  const file = argv.find((a, i) => !a.startsWith("--") && i !== t + 1);
  if (!file || Number.isNaN(day(todayText))) {
    console.error("usage: check-rate-card-rows.mjs rows.json [--today D]");
    return 2;
  }
  const rows = JSON.parse(readFileSync(file, "utf8"));
  const findings = checkRows(rows, day(todayText));
  findings.forEach((f) => console.log(f));
  console.log(`${rows.length} rows, ${findings.length} findings`);
  return findings.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
