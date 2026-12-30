// A row about the client's figures: whether its cause still stands, looked
// at in the records themselves. It closes when the cause is gone, by the
// next reading or on a person's "dealt with"; never by words.
import type { MarketingAlarm } from "@payroll/contract";
import {
  MARKETING_GRANT_WARNING_DAYS, marketingAddDays, marketingWeekBehind,
} from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";

/** Why the cause still stands; null where it is gone. */
type Check = (store: MarketingStoreOps, a: MarketingAlarm, at: string) =>
  Promise<string | null>;

const day = (iso: string) => iso.slice(0, 10);
const UNREAD = "its records could not be read";

const notRead: Check = async (store, a) => {
  const [platform, start] = a.subject.split("/");
  const got = await store.list(a.client, "daily-reading", (r) =>
    r.platform === platform && r.day >= start! && r.state === "read");
  if (!got.ok) return UNREAD;
  return got.records.length ? null
    : `no day of ${platform} has been read since ${start}`;
};

/** The rows of the chosen tier of the client's newest targets; null
 * where none is chosen, undefined where they cannot be read. */
async function chosenTier(store: MarketingStoreOps, client: string) {
  const l = await store.list(client, "targets");
  if (!l.ok) return undefined;
  const t = l.records.map((r) => r.record).filter((g) => g.chosen)
    .sort((a, b) => a.period < b.period ? 1 : -1)[0];
  const tier = t?.tiers.find((x) => x.tier === t.chosen);
  return t ? { rows: tier?.rows ?? [], startsOn: t.startsOn } : null;
}

/** Whether the client's plan still has the platform; true where that
 * cannot be told. */
async function planned(store: MarketingStoreOps, client: string,
  platform: string) {
  const t = await chosenTier(store, client);
  return !t || t.rows.some((r) => r.platform === platform);
}

const lapse: Check = async (store, a, at) => {
  const [platform, on] = a.subject.split("/");
  const got = await store.get(a.client, "connection", platform!);
  if (!got.ok && got.code !== "not-found") return UNREAD;
  // not linked is not mended, while the plan still needs the platform
  if (!got.ok || got.record.state !== "linked") {
    return await planned(store, a.client, platform!)
      ? `${platform} is not linked` : null;
  }
  const now = got.record.lapsesOn;
  const soon = day(new Date(Date.parse(at)
    + MARKETING_GRANT_WARNING_DAYS * 86_400_000).toISOString());
  return now && now <= soon
    ? `the access to ${platform} still ends on ${now ?? on}` : null;
};

/** The Monday of an ISO week, "2026-W51". */
function mondayOf(of: string) {
  const [year, n] = of.split("-W");
  const jan4 = `${year}-01-04`;
  const back = (new Date(`${jan4}T00:00:00Z`).getUTCDay() + 6) % 7;
  return marketingAddDays(jan4, 7 * (Number(n) - 1) - back);
}

const GULF_MS = 4 * 3_600_000;

/** A week's row is gone only once a later finished week, judged as the
 * week that raised it was, reads on or above the line. */
const week: Check = async (store, a, at) => {
  const [platform, measure, of] = a.subject.split("/");
  const still = (why: string) => `${measure} on ${platform}: ${why}`;
  const plan = await chosenTier(store, a.client);
  const readings = await store.list(a.client, "daily-reading",
    (r) => r.platform === platform);
  if (plan === undefined || !readings.ok) return UNREAD;
  const row = plan?.rows.find((r) => r.platform === platform
    && r.measure === measure);
  if (!row) return still("no target to read a later week against");
  const today = day(new Date(Date.parse(at) + GULF_MS).toISOString());
  const days = readings.records.map((r) => r.record);
  let why = "no later week has finished";
  for (let from = marketingAddDays(mondayOf(of!), 7);
    marketingAddDays(from, 6) < today; from = marketingAddDays(from, 7)) {
    const w = marketingWeekBehind(row, plan!.startsOn, Array.from(
      { length: 7 }, (_, i) => marketingAddDays(from, i)), days);
    if (w.behind === false) return null;
    why = w.behind ? `the week of ${from} is behind too`
      : `the week of ${from} could not be judged: ${w.figures}`;
  }
  return still(why);
};

/** A post's row is dealt with once the post is out or taken off. */
const post: Check = async (store, a) => {
  const got = await store.get(a.client, "post", a.subject);
  if (!got.ok) return got.code === "not-found" ? null : UNREAD;
  return ["public", "removed"].includes(got.record.state) ? null
    : "the post is neither out nor taken off the plan";
};

const CHECKS: Partial<Record<MarketingAlarm["kind"], Check>> = {
  "days-not-read": notRead, "grant-lapse": lapse, "week-behind": week,
  "post-behind": post };

/** Whether the row has a check a person can ask for. */
export const marketingRowChecked = (a: Pick<MarketingAlarm, "kind">) =>
  CHECKS[a.kind] !== undefined;

/** Why `a` still stands; null where its cause is gone. */
export async function marketingCauseStands(store: MarketingStoreOps,
  a: MarketingAlarm, at: string): Promise<string | null> {
  const check = CHECKS[a.kind];
  return check ? check(store, a, at)
    : "nothing in the product closes this row yet";
}
