// The daily digest as one alert-shaped record: counts and task ids by
// client. Its id holds the day, so one digest is sent a day.
import type { Alert } from "./alerts";
import type { DigestItem, TaskRow } from "./digest-types";

export const digestDay = (nowIso: string) => nowIso.slice(0, 10);
export const digestId = (nowIso: string) =>
  `digest/${digestDay(nowIso)}`;

function line(i: DigestItem): string {
  return i.kind === "overdue"
    ? `${i.task.id} (${i.task.client}) ${i.hours}h late`
    : `${i.task.id} (${i.task.client}) ${i.reason}, ${i.hours}h left`;
}

export function digestMessage(tasks: readonly TaskRow[],
  items: readonly DigestItem[], nowIso: string): string {
  const open = tasks.filter((t) => t.state !== "done").length;
  const late = items.filter((i) => i.kind === "overdue");
  const risk = items.filter((i) => i.kind === "at-risk");
  const parts = [`Tasks for ${digestDay(nowIso)}: ${open} open, `
    + `${late.length} overdue, ${risk.length} at risk.`];
  if (late.length) parts.push(`Overdue: ${late.map(line).join("; ")}.`);
  if (risk.length) parts.push(`At risk: ${risk.map(line).join("; ")}.`);
  return parts.join(" ");
}

export function digestAlert(tasks: readonly TaskRow[],
  items: readonly DigestItem[], nowIso: string): Alert {
  return { id: digestId(nowIso), rule: "task-digest",
    severity: items.some((i) => i.kind === "overdue") ? "warn"
      : "info",
    subject: digestDay(nowIso), client: null,
    message: digestMessage(tasks, items, nowIso),
    raisedAt: nowIso, sends: {} };
}
