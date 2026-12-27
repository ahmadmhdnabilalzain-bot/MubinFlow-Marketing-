// The names under which one order's jobs and rows speak of it: its id, and
// the job folders made for it (INT-social-<order>, INT-comments-<order>,
// INT-<order>).

export const jobNorm = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const OF_ORDER = ["", "social-", "comments-"];

/** The job names that can stand for one order. */
export const orderJobNames = (order: string) => OF_ORDER.map((k) =>
  `int-${k}${jobNorm(order)}`);
