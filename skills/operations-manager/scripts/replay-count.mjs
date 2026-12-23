#!/usr/bin/env node
// Replay classification after an outage.
// usage: node replay-count.mjs <file> --now ISO [--minutes-each M]
// File lines: id,sent,expiry  (sent yes|no; expiry ISO time or -).
// Labels: done (a duplicate if replayed), expired, valid.
import fs from "node:fs";
import { fileURLToPath } from "node:url";

export function classify(items, now) {
  const t = Date.parse(now);
  const c = { done: 0, expired: 0, valid: 0 };
  for (const it of items) {
    if (it.sent) c.done++;
    // An unreadable expiry is not proof the message is still wanted.
    else if (it.expiry !== "-" && !(Date.parse(it.expiry) >= t)) c.expired++;
    else c.valid++;
  }
  const wrong = c.done + c.expired;
  const wrongShare = items.length ? wrong / items.length : 0;
  return { total: items.length, ...c, wrong, wrongShare };
}

export function readItems(text) {
  return text.split("\n").map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#")).map((l) => {
      const [id, sent, expiry = "-"] = l.split(",").map((x) => x.trim());
      return { id, sent: /^(yes|true|1)$/i.test(sent), expiry };
    });
}

export function report(r, minutesEach) {
  const out = [`queue ${r.total}`, `already done (duplicates): ${r.done}`,
    `expired: ${r.expired}`, `still valid: ${r.valid}`,
    `wrong if replayed: ${r.wrong} of ${r.total} `
      + `(${(r.wrongShare * 100).toFixed(1)}%)`];
  if (minutesEach) {
    out.push(`by hand: ${r.valid} x ${minutesEach} min = `
      + `${r.valid * minutesEach} min`);
  }
  return out.join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const opt = (k) => a[a.indexOf(k) + 1];
  const items = readItems(fs.readFileSync(a[0], "utf8"));
  const r = classify(items, opt("--now") || new Date().toISOString());
  console.log(report(r, a.includes("--minutes-each") ? +opt("--minutes-each")
    : 0));
}
