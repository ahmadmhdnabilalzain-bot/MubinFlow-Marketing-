// The jobs that come by the clock, as data: what, how often, and at what
// hour of the client's own time. A job's occurrence has a slot name; a
// slot once done is not done again, and one the service missed while it
// was down is made up as soon as it is back.
import type { MarketingAgentId } from "@payroll/contract";
import { daysBefore, localOf } from "./clock-time";

export type JobRow = {
  id: string; what: string;
  every: "day" | "week" | "quarter" | "after-post" | "tick" | "order";
  /** Hour of the client's own day from which the job is due. */
  hour: number;
  /** After a post: hours after it went out. */
  afterHours?: number;
  /** After a post: each mark, in hours, read in turn. */
  marks?: readonly number[];
  /** Who is told when the job gives up or breaks. A step that fails
   * inside an order is told to that step's own seat (triage.ts); the
   * loop that throws is told to this one. */
  agent: MarketingAgentId;
};

export const JOBS: readonly JobRow[] = [
  { id: "read-day", agent: "marketing-analyst",
    every: "day", hour: 6,
    what: "Read each linked platform's figures of the day before" },
  { id: "read-post", agent: "marketing-analyst",
    every: "after-post", hour: 0, afterHours: 72,
    marks: [1, 24, 72, 168],
    what: "Read a post's figures at 1, 24 and 72 hours and 7 days" },
  { id: "pacing-watch", agent: "performance-lead",
    every: "day", hour: 8,
    what: "Add a corrective step where a figure is behind the last period" },
  { id: "pacing-week", agent: "account-manager",
    every: "week", hour: 8,
    what: "Tell the client the week's corrective steps, in plain words" },
  { id: "trend-watch", agent: "social-media-manager",
    every: "week", hour: 7,
    what: "Start the weekly trend watch (Mondays)" },
  { id: "voice-watch", agent: "film-producer",
    every: "week", hour: 6,
    what: "Name any voice a live order holds that is about to go" },
  { id: "rival-study", agent: "marketing-strategist",
    every: "quarter", hour: 5,
    what: "Refresh the study of the rivals, each quarter" },
  { id: "website-order", agent: "project-manager",
    every: "order", hour: 0,
    what: "Take each website order to its next automatic step" },
  { id: "logo-order", agent: "project-manager",
    every: "order", hour: 0,
    what: "Take each logo order to its next automatic step" },
  { id: "search-order", agent: "project-manager",
    every: "order", hour: 0,
    what: "Take each search and AI-visibility order to its next step" },
  { id: "social-order", agent: "project-manager",
    every: "order", hour: 0,
    what: "Take each social content order to its next automatic step" },
  { id: "social-insights", agent: "social-media-manager",
    every: "order", hour: 0,
    what: "Read each social order's best posting hours, once a day" },
  { id: "schedule-order", agent: "project-manager",
    every: "order", hour: 0,
    what: "Take each scheduling and campaigns order to its next step" },
  { id: "ads-order", agent: "project-manager",
    every: "order", hour: 0,
    what: "Take each ads management order to its next step" },
  { id: "ads-run", agent: "ppc-specialist",
    every: "order", hour: 0,
    what: "Read what each started ad campaign spent; warn and pause" },
  { id: "ads-close", agent: "ppc-specialist",
    every: "order", hour: 0,
    what: "Pause every started ad of a closed ads order, once" },
  { id: "ads-report", agent: "marketing-analyst",
    every: "order", hour: 0,
    what: "Make each ads order's month report once the month is over" },
  { id: "ads-figures", agent: "account-manager",
    every: "order", hour: 0,
    what: "Tell each started ads order's client its figures, at 72 hours "
      + "and weekly" },
  { id: "ads-listen", agent: "social-media-manager",
    every: "order", hour: 0,
    what: "Make each ads order's weekly listening digest, once a week" },
  { id: "ads-commerce", agent: "ppc-specialist",
    every: "order", hour: 0,
    what: "Take each ads order's catalogue ads to their next step" },
  { id: "ads-crisis", agent: "social-media-manager",
    every: "order", hour: 0,
    what: "Watch each started ads order's comments for a crisis; hold" },
  { id: "disk-clean", agent: "operations-manager",
    every: "day", hour: 3,
    what: "Move an approved month's takes, joins and renders to storage" },
  { id: "actions-due", agent: "project-manager",
    every: "tick", hour: 0,
    what: "Run what the action worker has due" },
];

/** The declared agent of the job named `name` (`<id>` or `<id>:...`). */
export const jobAgent = (name: string): string | undefined =>
  JOBS.find((r) => r.id === name.split(":")[0])?.agent;

/** The slot that is due for a job at an instant, or null when none is
 * (before its hour, or a job that has no slot of its own). The slot of
 * a weekly job is the Monday it belongs to; of a quarterly job, the
 * quarter. */
export function dueSlot(row: JobRow, now: string, zone: string):
  string | null {
  const l = localOf(now, zone);
  if (row.every === "tick") return now;
  if (row.every === "after-post" || row.every === "order") return null;
  if (row.every === "day") return l.hour >= row.hour ? l.date : null;
  if (row.every === "week") {
    return l.weekday === 1 && l.hour < row.hour ? null
      : daysBefore(l.date, l.weekday - 1);
  }
  const first = (l.month - 1) % 3 === 0 && l.date.endsWith("-01");
  if (first && l.hour < row.hour) return null;
  const q = Math.floor((l.month - 1) / 3) + 1;
  return `${l.date.slice(0, 4)}-Q${q}`;
}

/** The day whose figures a daily read takes: yesterday, by the client's
 * own calendar. */
export function yesterdayOf(now: string, zone: string): string {
  return daysBefore(localOf(now, zone).date, 1);
}

/** The instant from which a post's figures may be read. */
export function postReadyAt(publishedAt: string, hours: number): string {
  return new Date(Date.parse(publishedAt) + hours * 3_600_000)
    .toISOString();
}
