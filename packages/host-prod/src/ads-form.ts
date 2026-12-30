// The ads order form's record (CAM-03), kept in the host's database
// area `ads-form`: one record for each order, whatever the number of
// times the client saves the form before payment. The record holds the
// client's own ad budget apart from our fee, and no price (4ro).
import {
  clearMatter, fileMatter, type JobEnv,
} from "@payroll/marketing-worker-service";
import {
  adsIdentityOf, MarketingAdsForm, parseMarketingAdsForm,
  type MarketingAdsForm as AdsForm,
} from "@payroll/contract";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { pgKeyValue, pgRecords } from "./kv";

export type AdsFormSaved = { ok: true; record: AdsForm }
| { ok: false; code: string; why: string };

/** Asked before changed answers replace kept ones; a refusal keeps the
 * kept ones. */
export type AdsBeforeChange = (was: AdsForm, now: AdsForm) =>
  Promise<{ code: string; why: string } | undefined>;

/** True where `now` lacks an answer that `was` had in hand. */
export const adsAnswerLost = (was: AdsForm, now: AdsForm): boolean =>
  (was.destination !== undefined && now.destination === undefined)
  || Object.keys(was.accounts ?? {})
    .some((k) => now.accounts?.[k] === undefined);

const answers = (f: AdsForm) =>
  JSON.stringify({ ...f, savedAt: "", toldArabicLawAt: "" });

export type AdsFormStore = {
  /** Checks the fields and keeps them as the order's one record. */
  save(client: string, order: string, fields: unknown,
    beforeChange?: AdsBeforeChange): Promise<AdsFormSaved>;
  /** The order's record as kept, or `undefined`. */
  read(order: string): Promise<AdsForm | undefined>;
  /** The orders that have a record. */
  orders(): Promise<string[]>;
};

/** The store over the host's database and clock. */
export function adsFormStore(db: SqlRunner, now: () => string):
AdsFormStore {
  const kv = pgKeyValue(db, "ads-form", now);
  const read = async (order: string) => {
    const v = await kv.get(order);
    return v === undefined ? undefined
      : MarketingAdsForm.parse(JSON.parse(v));
  };
  const team = { records: pgRecords(db, now) } as never as JobEnv;
  /** A lower budget refused leaves the old one running: the team is told. */
  const belowLeast = async (client: string, order: string,
    was: AdsForm | undefined, fields: unknown, why: string) => {
    const asked = (fields as { monthlyAdBudgetAed?: unknown } | null)
      ?.monthlyAdBudgetAed;
    if (was?.client !== client || typeof asked !== "number"
      || asked >= was.adBudget.monthlyAed) return;
    await fileMatter(team, `${client}/${order}/budget-below`, { client,
      order, kind: "ads-held", at: now(), reasons: [`The client asked for `
        + `AED ${asked} a month and it is refused (${why}). AED ${
          was.adBudget.monthlyAed} still runs: talk with the client.`] });
  };
  return {
    read,
    orders: () => kv.keys(""),
    save: async (client, order, fields, beforeChange) => {
      const p = parseMarketingAdsForm(fields);
      if (!p.ok) {
        await belowLeast(client, order, await read(order), fields, p.why);
        return { ok: false, code: "invalid", why: p.why };
      }
      // an id the record cannot hold is refused here, never thrown
      const ids = MarketingAdsForm.shape.order.safeParse(order);
      const who = MarketingAdsForm.shape.client.safeParse(client);
      if (!ids.success || ids.data !== order || !who.success
        || who.data !== client) return { ok: false, code: "invalid",
        why: "order: not a usable id" };
      const i = p.input;
      const record = MarketingAdsForm.parse({
        order, client, savedAt: now(), platforms: i.platforms,
        toldArabicLawAt: now(),
        goal: i.goal, emirates: i.emirates, languages: i.languages,
        adBudget: { monthlyAed: i.monthlyAdBudgetAed,
          paidTo: "platforms" },
        package: { tier: i.tier, price: null },
        ...(i.destination ? { destination: i.destination } : {}),
        ...(i.accounts ? { accounts: i.accounts } : {}) });
      const was = await read(order);
      if (beforeChange && was?.client === client
        && answers(was) !== answers(record)) {
        const no = await beforeChange(was, record);
        if (no) return { ok: false, ...no };
      }
      const body = JSON.stringify(record);
      // an order belongs to the client that opened it: the first save
      // claims it in one insert, so two clients cannot both open it
      const first = await db.query("insert into host_kv values ($1, $2, "
        + "$3, $4) on conflict (area, key) do nothing returning key",
      ["ads-form", order, body, now()]);
      if (first.rows.length === 0) {
        const had = await read(order);
        if (had && had.client !== client) return { ok: false,
          code: "not-yours", why: "this order is another client's" };
        await kv.put(order, body);
      }
      // what the campaign writer reads for this order
      await pgRecords(db, now).put("ads-identity", `${client}/${order}`,
        adsIdentityOf(i.platforms.map((x) => x.platform), i.accounts));
      await clearMatter(team, `${client}/${order}/budget-below`);
      return { ok: true, record };
    },
  };
}
