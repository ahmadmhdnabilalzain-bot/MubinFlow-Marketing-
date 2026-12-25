// The ads order form's record (CAM-03), kept in the host's database
// area `ads-form`: one record for each order, whatever the number of
// times the client saves the form before payment. The record holds the
// client's own ad budget apart from our fee, and no price (4ro).
import {
  adsIdentityOf, adsYoutubeId, MarketingAdsForm, parseMarketingAdsForm,
  type MarketingAdsForm as AdsForm,
} from "@payroll/contract";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { pgKeyValue, pgRecords } from "./kv";

export type AdsFormSaved = { ok: true; record: AdsForm }
| { ok: false; code: "invalid" | "not-yours"; why: string };

export type AdsFormStore = {
  /** Checks the fields and keeps them as the order's one record. */
  save(client: string, order: string, fields: unknown):
  Promise<AdsFormSaved>;
  /** The order's record as kept, or `undefined`. */
  read(order: string): Promise<AdsForm | undefined>;
  /** The orders that have a record. */
  orders(): Promise<string[]>;
};

type Accounts = Readonly<Record<string, string | undefined>>;

/** The client's word that their film file and their video are the same
 * film was for the link they gave with it: a new link voids it, and
 * they are asked again. */
export function stillSame(had: Accounts | undefined,
  next: Accounts): Accounts {
  const was = had?.["youtube-film"], now = next["youtube-film"];
  if (!was || adsYoutubeId(was) === adsYoutubeId(now ?? "")) return next;
  const { "youtube-film-same": _, ...rest } = next;
  return rest;
}

/** The store over the host's database and clock. */
export function adsFormStore(db: SqlRunner, now: () => string):
AdsFormStore {
  const kv = pgKeyValue(db, "ads-form", now);
  const read = async (order: string) => {
    const v = await kv.get(order);
    return v === undefined ? undefined
      : MarketingAdsForm.parse(JSON.parse(v));
  };
  return {
    read,
    orders: () => kv.keys(""),
    save: async (client, order, fields) => {
      const p = parseMarketingAdsForm(fields);
      if (!p.ok) return { ok: false, code: "invalid", why: p.why };
      // an id the record cannot hold is refused here, never thrown
      const ids = MarketingAdsForm.shape.order.safeParse(order);
      const who = MarketingAdsForm.shape.client.safeParse(client);
      if (!ids.success || ids.data !== order || !who.success
        || who.data !== client) return { ok: false, code: "invalid",
        why: "order: not a usable id" };
      const i = p.input;
      const accounts = i.accounts && stillSame(
        (await read(order))?.accounts, i.accounts);
      const record = MarketingAdsForm.parse({
        order, client, savedAt: now(), platforms: i.platforms,
        toldArabicLawAt: now(),
        goal: i.goal, emirates: i.emirates, languages: i.languages,
        adBudget: { monthlyAed: i.monthlyAdBudgetAed,
          paidTo: "platforms" },
        package: { tier: i.tier, price: null },
        ...(i.destination ? { destination: i.destination } : {}),
        ...(accounts ? { accounts } : {}) });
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
      return { ok: true, record };
    },
  };
}
