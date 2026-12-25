// What the client files and reads about the comment watch on their ads
// page: what happened (the only source of a known cause, see
// worker-service/src/ads-crisis-cause.ts) and what is paused. Stored
// under the signed-in client's own order, so nothing reaches another's.
import { createHash } from "node:crypto";
import {
  ADS_CRISIS, ADS_ORDERS, CAUSE_DAYS, type AdsPlatform, type CrisisCause,
  type CrisisState, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import { ADS_WIRED_DOORS } from "./ads-accounts";
import { wordsMax } from "../../client-api/src/limits";
import { adsLine } from "../../worker-service/src/ads-lines";
import { liveCauses } from "../../worker-service/src/ads-crisis-cause";
import { platformAds } from "../../worker-service/src/platform-names";

export const ADS_CAUSES = "ads-cause";
const ABOUT = ["all", "meta", "tiktok", "google", "youtube",
  "snapchat", "linkedin",
  "x", "reddit"];
type Rec = Pick<ServiceRecords, "get" | "put" | "list">;
export type CauseInput = { about: string; words: string };

const closedOrder = async (rec: Rec, client: string, order: string) =>
  await rec.get<{ closed?: boolean }>(ADS_ORDERS, `${client}/${order}`);
const day = (at: string, back = 0) => new Date(Date.parse(at)
  - back * 864e5).toISOString().slice(0, 10);

/** One record for the same words about the same place in a day, so a
 * double press files one. */
export async function fileCauseOver(rec: Rec, at: string, seat: {
  client: string; name: string }, order: string, a: CauseInput):
Promise<{ ok: true } | { ok: false; why: string }> {
  const words = a.words.trim();
  if (!words) return { ok: false, why: "say what happened" };
  if (words.replace(/\r\n/g, "\n").length > wordsMax("cause")) {
    return { ok: false, why: "too long" };
  }
  if (!ABOUT.includes(a.about)) return { ok: false, why: "no such place" };
  const mine = await closedOrder(rec, seat.client, order);
  if (!mine) return { ok: false, why: "no such order" };
  if (mine.closed) return { ok: false, why: "the order is closed" };
  const id = createHash("sha256").update(`${a.about}/${words}`)
    .digest("hex").slice(0, 24);
  const key = `${seat.client}/${order}/${day(at)}/${id}`;
  if (!await rec.get(ADS_CAUSES, key)) {
    await rec.put(ADS_CAUSES, key, { id, at, by: seat.name, words,
      signedInAs: seat.client,
      about: a.about as AdsPlatform | "all" } satisfies CrisisCause);
  }
  return { ok: true };
}

/** Only the days a cause can still count are read. */
export async function causesOver(rec: Rec, client: string, order: string,
  now: string) {
  const out: CrisisCause[] = [];
  for (let back = CAUSE_DAYS; back >= 0; back -= 1) {
    const found = await rec.list<CrisisCause>(ADS_CAUSES,
      `${client}/${order}/${day(now, back)}/`);
    out.push(...found.map((x) => x.value));
  }
  return out;
}

/** What is paused by an open comment alarm, and since when. */
async function pausedOver(rec: Rec, client: string, order: string) {
  const s = await rec.get<CrisisState>(ADS_CRISIS, `${client}/${order}`);
  const open = (s?.alarms ?? []).filter((a) => a.clearedAt === undefined);
  return open.map((a) => {
    // only what this alarm paused
    const names = Object.entries(s?.paused ?? {})
      .filter(([, p]) => p?.alarm === a.key).map(([x]) => platformAds(x));
    return { alarm: a.key, since: a.raisedAt.slice(0, 10),
      others: open.length > 1, names: {
        en: names.map((n) => n.en).join(", "),
        ar: names.map((n) => n.ar).join(", ") } };
  });
}

/** The words of the page's two cards (held in English until their
 * Arabic passes the gate), what the client has told us that still
 * counts, and what is paused. */
export async function causeViewOver(rec: Rec, now: string, client: string,
  order: string, doors: typeof ADS_WIRED_DOORS = ADS_WIRED_DOORS) {
  const line = (k: string) => adsLine(`ads-crisis.${k}`);
  const closed = (await closedOrder(rec, client, order))?.closed === true;
  return { closed,
    // the page speaks of watched comments only where a door is joined
    watched: Object.keys(doors),
    lines: { title: line("causeTitle"), lead: line("causeLead"),
      about: line("causeAbout"), all: line("causeAll"),
      note: line("causeNote"), send: line("causeSend"),
      saved: line("causeSaved"), filed: line("causeFiled"),
      liftTitle: line("liftTitle"), liftSince: line("liftSince"),
      liftWhere: line("liftWhere"), liftWhy: line("liftWhy"),
      liftButton: line("liftButton"), liftNote: line("liftNote"),
      liftSaved: line("liftSaved"), liftOther: line("liftOther") },
    paused: await pausedOver(rec, client, order),
    filed: liveCauses(await causesOver(rec, client, order, now), client,
      now) };
}
