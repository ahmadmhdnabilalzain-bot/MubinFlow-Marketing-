// Back-plan from a due date in working days. Usage:
//   node back-plan.mjs --due YYYY-MM-DD --days N [--preview-gap 5]
//     [--holidays d1,d2] [--weekend sat,sun] [--brief-start YYYY-MM-DD]
// --days: working days of work before the first preview goes out.
// The first preview goes out at least 5 working days before the due
// date; never shortened. Prints latest start and preview send date,
// and the gap in days to the brief's own start when one is given.
import { pathToFileURL } from "node:url";

const DAY = 86400000;
const NAMES = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const ms = (s) => Date.parse(`${s}T00:00:00Z`);

export function makeCalendar(holidays = [], weekend = ["sat", "sun"]) {
  const off = new Set(holidays);
  const wk = new Set(weekend.map((w) => NAMES.indexOf(w)));
  return (t) => !wk.has(new Date(t).getUTCDay()) && !off.has(iso(t));
}

export function stepBack(from, n, isWork) {
  let t = ms(from);
  let left = n;
  while (left > 0) {
    t -= DAY;
    if (isWork(t)) left -= 1;
  }
  return iso(t);
}

export function backPlan(o) {
  const isWork = makeCalendar(o.holidays, o.weekend);
  const gap = o.previewGap ?? 5;
  const preview = stepBack(o.due, gap, isWork);
  const start = stepBack(preview, o.days, isWork);
  const out = { preview, latestStart: start, briefGapDays: null };
  if (o.briefStart) {
    out.briefGapDays = Math.round((ms(o.briefStart) - ms(start)) / DAY);
  }
  return out;
}

function parse(argv) {
  const get = (k) => argv[argv.indexOf(k) + 1];
  const has = (k) => argv.includes(k);
  return {
    due: get("--due"), days: Number(get("--days")),
    previewGap: has("--preview-gap") ? Number(get("--preview-gap")) : 5,
    holidays: has("--holidays") ? get("--holidays").split(",") : [],
    weekend: has("--weekend") ? get("--weekend").split(",") : undefined,
    briefStart: has("--brief-start") ? get("--brief-start") : undefined,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = backPlan(parse(process.argv.slice(2)));
  console.log(`preview send date: ${r.preview}`);
  console.log(`latest start: ${r.latestStart}`);
  if (r.briefGapDays !== null) {
    console.log(`brief start minus latest start: ${r.briefGapDays} days`);
    console.log("(positive: the brief starts too late for the date)");
  }
}
