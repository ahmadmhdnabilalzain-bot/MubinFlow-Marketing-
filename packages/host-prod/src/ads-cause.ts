// What the client says happened, filed from their ads page and read by
// the comment watch: the only source of a known cause (see
// worker-service/src/ads-crisis-cause.ts). Stored under the signed-in
// client's own order, so no filing reaches another client's.
import { createHash } from "node:crypto";
import { ADS_ORDERS, type AdsPlatform, type CrisisCause,
  type ServiceRecords }
  from "@payroll/marketing-worker-service";
import { adsLine } from "../../worker-service/src/ads-lines";
import { liveCauses } from "../../worker-service/src/ads-crisis-cause";

export const ADS_CAUSES = "ads-cause";
export const CAUSE_MAX = 500;
const ABOUT = ["all", "meta", "tiktok", "google", "snapchat", "linkedin",
  "x", "pinterest"];
type Rec = Pick<ServiceRecords, "get" | "put" | "list">;
export type CauseInput = { about: string; words: string };

export async function fileCauseOver(rec: Rec, at: string, seat: {
  client: string; name: string }, order: string, a: CauseInput):
Promise<{ ok: true } | { ok: false; why: string }> {
  const words = a.words.trim();
  if (!words || words.length > CAUSE_MAX) return { ok: false,
    why: "say what happened in a few words" };
  if (!ABOUT.includes(a.about)) return { ok: false, why: "no such place" };
  if (!await rec.get(ADS_ORDERS, `${seat.client}/${order}`)) {
    return { ok: false, why: "no such order" };
  }
  const id = createHash("sha256").update(`${seat.client}/${order}/${at}`
    + `/${a.about}/${words}`).digest("hex").slice(0, 24);
  await rec.put(ADS_CAUSES, `${seat.client}/${order}/${id}`, { id, at,
    by: seat.name, signedInAs: seat.client, words,
    about: a.about as AdsPlatform | "all" } satisfies CrisisCause);
  return { ok: true };
}

export async function causesOver(rec: Rec, client: string, order: string) {
  return (await rec.list<CrisisCause>(ADS_CAUSES, `${client}/${order}/`))
    .map((x) => x.value);
}

/** The words of the form (held in English until their Arabic passes the
 * gate) and what the client has told us that still counts. */
export async function causeViewOver(rec: Rec, now: string, client: string,
  order: string) {
  const line = (k: string) => adsLine(`ads-crisis.${k}`);
  return { max: CAUSE_MAX,
    lines: { title: line("causeTitle"), lead: line("causeLead"),
      about: line("causeAbout"), all: line("causeAll"),
      note: line("causeNote"), send: line("causeSend"),
      saved: line("causeSaved"), filed: line("causeFiled") },
    filed: liveCauses(await causesOver(rec, client, order), client, now) };
}
