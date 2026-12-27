// What the client bought is N full days from the first day the ads run
// (LEDGER 4un). A start later than the plan's first day moves the paused
// campaign's days, on the same campaign, read back, before it is switched
// on. Where the platform cannot be told or does not take it, nothing is
// switched on and one row asks a person to set the days; their goOn says
// they are set.
import { askOf, begin, heard, mayAsk, noAnswer } from "./ads-asks";
import { addDays, gulfDate, type AdsRun } from "./ads-core";
import type {
  AdsBuilt, AdsDates, AdsPlatformPlan, AdsRedated,
} from "./ads-ports";

/** The days first: a row's words are cut at their end. */
const byHand = (d: AdsDates, why: string) => `Set its first day ${
  d.startDate} and last day ${d.endDate} in the ad account and answer goOn `
  + `that same day. ${why}`;

/** Asks a person to set these days, and keeps which were asked. */
async function askPerson(r: AdsRun, place: string, d: AdsDates, why: string) {
  askOf(r, place).dates = d;
  await noAnswer(r, place, byHand(d, why), true);
}

/** The new days are on the plan and the client's page. */
async function moved(r: AdsRun, pp: AdsPlatformPlan, d: AdsDates) {
  await heard(r, `dates-${pp.platform}`);
  if (Object.keys(r.s.launched).every((x) => x === pp.platform)) {
    r.s.plan!.startDate = d.startDate;
  }
  (r.s.starts ??= {})[pp.platform] = d.startDate;
}

/** True where the campaign may be switched on with its full days. */
export async function fullDays(r: AdsRun, pp: AdsPlatformPlan,
  built: AdsBuilt): Promise<boolean> {
  const x = pp.platform, today = gulfDate(r.at), p = r.s.plan!;
  if (r.s.builtFor?.plan !== p.id) {
    r.s.builtFor = { plan: p.id, start: p.startDate };
    delete r.s.starts;
  }
  if (today <= (r.s.starts?.[x] ?? r.s.builtFor.start)) return true;
  const d = { startDate: today, endDate: addDays(today, pp.days - 1) };
  const place = `dates-${x}`, w = r.p.writers[x];
  const may = await mayAsk(r, place, !!w?.redate);
  if (may === "held") return false;
  if (!w?.redate) {
    // their word counts for the days asked, on the day they were for
    if (may === "goOn"
      && r.s.asks?.[place]?.dates?.startDate === d.startDate) {
      await w?.keepDates?.(r.client, r.order, built, d);
      await moved(r, pp, d);
      return true;
    }
    askOf(r, place).n += 1;
    await askPerson(r, place, d, may === "goOn"
      ? "The days asked before have passed." : "No door moves them.");
    return false;
  }
  await begin(r, place);
  const got: AdsRedated = await w.redate(r.client, r.order, built, d)
    .catch((e: Error) => ({ ok: false as const, why: e.message }));
  if (got.ok && got.read.startDate === d.startDate
    && got.read.endDate === d.endDate) {
    await moved(r, pp, d);
    return true;
  }
  const why = got.ok ? "The platform reads other days back." : got.why;
  await askPerson(r, place, d, why);
  return false;
}
