// What ran beside what: the agents' runs laid on the clock, grouped
// where their times overlap. Read from the run records alone.
import type { RunData } from "./page-data";
import { esc, section } from "./page-html";

type Row = { who: string; what: string; from: number; to: number;
  at: string; end: string };

const label = (k: Record<string, unknown>) =>
  `${k["step"]} ${k["artifact"]} version ${k["version"]}`;

function rowsOf(d: RunData): Row[] {
  const out: Row[] = [];
  for (const t of d.tasks) {
    const k = t.task as Record<string, unknown>;
    for (const r of t.run) {
      const from = Date.parse(String(r["startedAt"]));
      const to = Date.parse(String(r["endedAt"]));
      if (Number.isNaN(from) || Number.isNaN(to)) continue;
      out.push({ who: String(k["agent"]), what: label(k), from,
        to: Math.max(from, to), at: String(r["startedAt"]),
        end: String(r["endedAt"]) });
    }
  }
  return out.sort((a, b) => a.from - b.from || a.to - b.to);
}

/** Runs whose times overlap, in groups, earliest first. A run that
 * starts before the group's latest end joins it. */
export function besideGroups<T extends { from: number; to: number }>(
  rows: readonly T[]): T[][] {
  const groups: T[][] = [];
  let end = -Infinity;
  for (const r of rows) {
    const last = groups[groups.length - 1];
    if (last !== undefined && r.from < end) {
      last.push(r);
      end = Math.max(end, r.to);
    } else {
      groups.push([r]);
      end = r.to;
    }
  }
  return groups;
}

const secs = (r: Row) => ((r.to - r.from) / 1000).toFixed(2);

/** The section: the widest overlap, then each group with its times. */
export function besideSection(d: RunData): string {
  const groups = besideGroups(rowsOf(d));
  const widest = Math.max(0, ...groups.map((g) => g.length));
  const noted = Math.max(0, ...d.walks.map((w) => w.beside ?? 0));
  const body = groups.map((g, i) => `<div class=card><b>${g.length > 1
    ? `${g.length} side by side` : "alone"}</b> (group ${i + 1})<table>`
    + "<tr><th>Agent</th><th>Step</th><th>Started</th><th>Ended</th>"
    + "<th>Seconds</th></tr>" + g.map((r) => `<tr><td>${esc(r.who)}</td>`
      + `<td>${esc(r.what)}</td><td>${esc(r.at)}</td><td>${esc(r.end)}`
      + `</td><td>${secs(r)}</td></tr>`).join("") + "</table></div>")
    .join("");
  const line = groups.length === 0 ? "<p class=n>No agent has run yet.</p>"
    : `<p>Most runs side by side by their times: ${widest}. Most the `
      + `walks started together in one batch: ${noted}.</p>`;
  return section("beside", "What ran beside what",
    "Runs are grouped where their times overlap; a group of more than "
    + "one ran side by side.", line + body);
}
