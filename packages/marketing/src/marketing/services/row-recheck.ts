// A row about the client's figures: whether its cause still stands, looked
// at in the records themselves. It closes when the cause is gone, by the
// next reading or on a person's "dealt with"; never by words.
import type { MarketingAlarm } from "@payroll/contract";
import { MARKETING_GRANT_WARNING_DAYS } from "@payroll/engine/marketing";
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

/** Whether the client's plan (the chosen tier of the newest targets)
 * still has the platform; true where that cannot be told. */
async function planned(store: MarketingStoreOps, client: string,
  platform: string) {
  const l = await store.list(client, "targets");
  if (!l.ok) return true;
  const t = l.records.map((r) => r.record).filter((g) => g.chosen)
    .sort((a, b) => a.period < b.period ? 1 : -1)[0];
  return !t || t.tiers.some((x) => x.tier === t.chosen
    && x.rows.some((r) => r.platform === platform));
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

const week: Check = async (store, a) => {
  const [platform, measure] = a.subject.split("/");
  const got = await store.get(a.client, "standing",
    `${platform}/${measure}`);
  if (!got.ok) return UNREAD;
  return got.record.standing === "behind"
    ? `${measure} on ${platform} is still behind` : null;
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
