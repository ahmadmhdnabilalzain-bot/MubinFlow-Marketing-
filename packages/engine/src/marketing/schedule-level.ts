// Load levelling: tasks that share an agent are moved later, inside
// their float where it allows, so no agent passes a daily cap of
// hours. Source read (2026-12-10): the `project-plan` template
// ("Capacity": planned hours, available hours, percent) and the
// `capacity-planning` playbook of this repository (a load above 80
// per cent needs a decision). Method: the standard serial one: tasks
// with the least float go first, each at the earliest day that fits.
import { marketingScheduleRefuse } from "./schedule-days";
import type { MarketingScheduleRefusal } from "./schedule-days";
import { marketingSpan, marketingTimes } from "./schedule-core";
import type { MarketingScheduleTask } from "./schedule-core";

/** A task with its agent and its total hours of work. */
export type MarketingLoadTask = MarketingScheduleTask & {
  owner: string; hours: number;
};

export type MarketingLevelledLoad = {
  ok: true; start: Record<string, number>; delayed: string[];
  length: number; unlevelledLength: number;
  peak: Record<string, number>;
};

type Used = Map<string, number[]>;

const fits = (used: Used, t: MarketingLoadTask, at: number,
  perDay: number, cap: number) => {
  const row = used.get(t.owner) ?? [];
  for (let d = at; d < at + marketingSpan(t.days); d++) {
    if ((row[d] ?? 0) + perDay > cap + 1e-9) return false;
  }
  return true;
};

function book(used: Used, t: MarketingLoadTask, at: number, perDay: number) {
  const row = used.get(t.owner) ?? [];
  for (let d = at; d < at + marketingSpan(t.days); d++) {
    row[d] = (row[d] ?? 0) + perDay;
  }
  used.set(t.owner, row);
}

/** Levels the tasks against `hoursPerDay`, the most one agent works
 * in a day. A task whose own daily hours pass the cap is refused: no
 * move can fix it. A task of 0 days takes no hours. */
export function marketingLevelLoad(input: {
  tasks: readonly MarketingLoadTask[]; hoursPerDay: number;
}): MarketingLevelledLoad | MarketingScheduleRefusal {
  const cap = input.hoursPerDay;
  if (!Number.isFinite(cap) || cap <= 0) {
    return marketingScheduleRefuse("bad-input",
      "The daily cap must be more than zero hours.");
  }
  const base = marketingTimes(input.tasks);
  if (!base.ok) return base;
  const float = new Map(base.timed.map((t) => [t.id, t.ls]));
  const left = [...input.tasks].sort((a, b) =>
    float.get(a.id)! - float.get(b.id)! || a.id.localeCompare(b.id));
  const start = new Map<string, number>();
  const used: Used = new Map();
  const planned = new Map(base.timed.map((t) => [t.id, t.es]));
  while (left.length > 0) {
    const i = left.findIndex((t) => t.after.every((a) => start.has(a)));
    const t = left.splice(i, 1)[0]!;
    const days = marketingSpan(t.days);
    const perDay = days === 0 ? 0 : t.hours / days;
    if (perDay > cap + 1e-9 || !Number.isFinite(perDay) || perDay < 0) {
      return marketingScheduleRefuse("over-cap",
        `The task ${t.id} needs more hours a day than the cap.`);
    }
    let at = Math.max(0, ...t.after.map(
      (a) => start.get(a)! + marketingSpan(byId(input.tasks, a).days)));
    while (!fits(used, t, at, perDay, cap)) at++;
    book(used, t, at, perDay);
    start.set(t.id, at);
  }
  return summary(input.tasks, start, planned, used, base.length);
}

const byId = (tasks: readonly MarketingLoadTask[], id: string) =>
  tasks.find((t) => t.id === id)!;

function summary(tasks: readonly MarketingLoadTask[],
  start: Map<string, number>, planned: Map<string, number>, used: Used,
  unlevelledLength: number): MarketingLevelledLoad {
  const length = Math.max(0, ...tasks.map(
    (t) => start.get(t.id)! + marketingSpan(t.days)));
  const peak: Record<string, number> = {};
  for (const [who, row] of used) peak[who] = Math.max(0, ...row.filter(
    (x) => x !== undefined));
  return { ok: true, start: Object.fromEntries(start), length,
    unlevelledLength, peak,
    delayed: tasks.filter((t) => start.get(t.id)! > planned.get(t.id)!)
      .map((t) => t.id) };
}
