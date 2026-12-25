// Check 10 of the full pool audit (FIX-EXAM-3): two sources a service
// carries must not give different revision-round counts. LEDGER 4qr:
// every client order includes two revision rounds and no more; a
// playbook that says one round (or three) leaves the maker to guess,
// and the reviewer fails the answer for the conflict. The ledger's own
// count is the reference when the service carries it; otherwise the
// count most sources give. No model call.
import fs from "node:fs";
import path from "node:path";
import { stripScoped } from "./pool-map.mjs";
import { socialOneRound } from "./social-round.mjs";

const N = "one|two|three|four|five|single|1|2|3|4|5";
const WORD = { one: 1, single: 1, two: 2, three: 3, four: 4, five: 5 };
const PATTERNS = [
  `\\b(${N})\\s+(?:included\\s+|client\\s+|free\\s+)?revision\\s+rounds?\\b`,
  `\\brevisions?\\s*\\((${N})\\s+rounds?\\)`,
  `\\b(${N})\\s+rounds?\\s+of\\s+(?:changes|revisions?|amends|edits)\\b`,
  `\\b(${N})\\s+rounds?\\s+with\\s+clear\\b`];
const LEDGER = /^(LEDGER\.md|docs\/ledger\/)/;
const TEXT = /\.(md|txt)$/;

/** The round counts a text gives: [{ n, line, text }] (line from 1). */
export function roundCounts(text) {
  const out = [];
  const lines = text.split("\n");
  lines.forEach((l, i) => {
    const near = lines.slice(Math.max(0, i - 1), i + 4).join(" ");
    for (const p of PATTERNS) {
      for (const m of l.matchAll(new RegExp(p, "gi"))) {
        const k = m[1].toLowerCase();
        const n = WORD[k] ?? Number(k);
        if (n === 1 && socialOneRound(near, near.indexOf(m[0]), m[0])) {
          continue;
        }
        out.push({ n, line: i + 1, text: l.trim() });
      }
    }
  });
  return out;
}

/** What each source of one service says: [{ at, n, text }]. */
function sayings(ctx) {
  const seen = new Set(), out = [];
  for (const e of ctx.entries) {
    if (seen.has(e.source) || !TEXT.test(e.source)) continue;
    seen.add(e.source);
    const f = path.join(ctx.root, e.source);
    if (!fs.existsSync(f)) continue;
    const raw = fs.readFileSync(f, "utf8");
    const kept = stripScoped(raw, e.source, ctx.services, ctx.map);
    for (const c of roundCounts(kept)) {
      out.push({ ...c, source: e.source,
        at: `${e.source}:${raw.split("\n").indexOf(c.text) + 1 || c.line}` });
    }
  }
  return out;
}

/** The count the sources are held to: the ledger's, else the most
 * common. */
function reference(says) {
  const led = says.find((s) => LEDGER.test(s.source));
  if (led) return led;
  const by = new Map();
  for (const s of says) by.set(s.n, (by.get(s.n) ?? 0) + 1);
  const top = [...by].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0];
  return says.find((s) => s.n === top);
}

/** The lines of one service whose count differs from the reference. */
export function roundItems(ctx) {
  const says = sayings(ctx);
  if (new Set(says.map((s) => s.n)).size < 2) return [];
  const ref = reference(says);
  return says.filter((s) => s.n !== ref.n).map((s) => `${s.at}: `
    + `${s.n} revision round${s.n === 1 ? "" : "s"}, but ${ref.at} gives `
    + `${ref.n} (4qr: two revision rounds and no more)`);
}
