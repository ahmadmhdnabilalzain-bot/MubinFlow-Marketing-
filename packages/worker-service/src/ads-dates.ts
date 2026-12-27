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

const byHand = (d: AdsDates, why: string) => `${why} Set its first day ${
  d.startDate} and last day ${d.endDate} in the ad account, then answer `
  + "goOn: it is switched on";

/** The new days are on the plan and the client's page. */
async function moved(r: AdsRun, pp: AdsPlatformPlan, d: AdsDates) {
  await heard(r, `dates-${pp.platform}`);
  if (Object.keys(r.s.launched).length === 0) {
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
  // a person set them by hand and said so: there is no door to ask
  if (may === "goOn" && !w?.redate) {
    await moved(r, pp, d);
    return true;
  }
  if (!w?.redate) {
    askOf(r, place).n += 1;
    await noAnswer(r, place, byHand(d, "No door moves them."), true);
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
  await noAnswer(r, place, byHand(d, why), true);
  return false;
}
