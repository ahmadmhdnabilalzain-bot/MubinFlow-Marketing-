// The quota a piece costs, from the table of `pages.ts`. The table is
// data with its page and the day it was read; one read longer ago than
// `maxAgeDays` makes an estimate refuse until the page is read again.
import { COST, PAGE, READ_ON } from "./pages";

export type Estimate = { ok: true; units: number; uploads: number;
  steps: string[]; source: string; readOn: string }
  | { ok: false; message: string };

/** What publishing one film costs: an upload (its own bucket), and the
 * units of a cover and of the calls that follow. */
export function estimatePublish(i: { cover: boolean; today: string;
  maxAgeDays?: number }): Estimate {
  const max = i.maxAgeDays ?? 90;
  const age = Math.floor((Date.parse(i.today) - Date.parse(READ_ON))
    / 86_400_000);
  if (Number.isNaN(age) || age > max) return { ok: false, message:
    `the quota table was read on ${READ_ON}, ${age} days ago (limit `
    + `${max}); read ${PAGE.quota} again` };
  const steps = ["videos.insert"];
  if (i.cover) steps.push("thumbnails.set");
  return { ok: true, uploads: 1, steps, source: PAGE.quota,
    readOn: READ_ON, units: steps.filter((s) => s !== "videos.insert")
      .reduce((n, s) => n + COST[s as keyof typeof COST], 0) };
}
