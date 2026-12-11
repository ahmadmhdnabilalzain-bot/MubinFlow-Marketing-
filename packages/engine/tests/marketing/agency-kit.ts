import type { MarketingTaskMove } from "../../src/marketing";

/** Twelve tasks over two weeks (2026-11-30 Monday to 2026-12-11), days
 * counted as working days: task k is created on day k (at most 5),
 * started a day later, in review two days after that, and delivered on
 * the next working day. Tasks 3 and 7
 * went back from review once (rework). Task 12 is not delivered. */
export function twelve(): MarketingTaskMove[] {
  const out: MarketingTaskMove[] = [];
  let n = 1;
  const at = (day: number, hour = 9) => {
    const cal = 30 + day + 2 * Math.floor(day / 5);
    const t = new Date(Date.UTC(2026, 10, cal, hour));
    const hh = String(hour).padStart(2, "0");
    return `${t.toISOString().slice(0, 10)} ${hh}:00`;
  };
  const mv = (taskId: string, from: string, to: string, day: number,
    hour = 9, reason: string | null = null) => out.push({ n: n++, taskId,
    owner: "copywriter", from, to, timestamp: at(day, hour), reason });
  for (let k = 1; k <= 12; k++) {
    const id = `t${k}`;
    const d = Math.min(k, 5);
    mv(id, "queued", "queued", d - 1, 8);
    mv(id, "queued", "in-progress", d, 9);
    mv(id, "in-progress", "in-review", d + 1, 9);
    if (k === 12) continue;
    if (k === 3 || k === 7) {
      mv(id, "in-review", "in-progress", d + 2, 9, "changes");
      mv(id, "in-progress", "in-review", d + 2, 15);
    }
    mv(id, "in-review", "signed-off", d + 3, 9);
    mv(id, "signed-off", "delivered", d + 3, 11);
  }
  return out.sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .map((m, i) => ({ ...m, n: i + 1 }));
}
