// The client's field for the rivals' study, fixed from their own words:
// our team's answer to the study's row, else what the chats of the paid
// orders running today kept (the sector words, what they sell, the
// licence; the signed brief is that chat's own record). A sector of the
// chat's list is never a word of theirs. With no field from any, one row
// asks our team for the trade, and the study waits for the answer.
import {
  MARKETING_SECTORS, marketingChatKey, marketingOrderPlanKey,
  marketingPeriodHas, openTeamRow, TEAM_QUEUE,
} from "@payroll/contract";
import { fixClient, type Fixed } from "@payroll/marketing-field-library";
import { marketingPaidOrders } from "@payroll/marketing/marketing";
import { clearMatter } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { TEAM_WORK, type Work } from "./team-queue";

const LINES = ["offer", "services", "licence"];

/** What the chats of the running paid orders kept of the trade. */
async function chatWords(h: ProdHost, client: string): Promise<string[]> {
  const paid = await marketingPaidOrders(h.ports.store, client);
  if (!paid) throw new Error("the paid orders cannot be read");
  const out: string[] = [];
  for (const o of paid) {
    if (!o.service
      || !marketingPeriodHas(marketingOrderPlanKey(o), h.time.iso())) {
      continue;
    }
    const r = await h.ports.store.get(client, "intake-chat",
      marketingChatKey(client, o.service));
    if (!r.ok && r.code !== "not-found") throw new Error(r.message);
    if (!r.ok || r.record.order !== o.id) continue;
    const { sectorWords, floor } = r.record;
    out.push(...[sectorWords, ...LINES.map((f) => floor[f]?.value)]
      .filter((w): w is string => !!w));
  }
  return out;
}

/** The field the words fix; null where they name none or two alike. */
function fixed(words: string[], city: string): Fixed | null {
  if (!words.length) return null;
  const got = fixClient({ activities: words, place: city });
  return got.leafId ? got : null;
}

/** The trade from the client's words, or null with the row filed. */
export async function tradeOf(h: ProdHost, client: string,
  sector: string, city: string): Promise<Fixed | null> {
  const records = pgRecords(h.db, h.time.iso);
  const key = `${client}/stopped/rival-trade`;
  const work = await records.get<Work>(TEAM_WORK, key);
  const answers = (work?.log ?? []).filter((e) => e.act === "done")
    .map((e) => e.note ?? "").reverse();
  const own = MARKETING_SECTORS.includes(sector) ? [] : [sector];
  let got: Fixed | null = null;
  for (const a of answers) got ??= fixed([a], city);
  got ??= fixed([...own, ...await chatWords(h, client)], city);
  if (got) {
    await clearMatter({ records } as never, key);
    return got;
  }
  const had = await records.get<{ status: string; at: string }>(
    TEAM_QUEUE, key);
  // a row still waiting for its answer is left as it is
  if (had?.status === "open" && !(work?.of === had.at && work.done)) {
    return null;
  }
  await openTeamRow(records, key, { client, kind: "triage",
    at: h.time.iso(), seat: "account-manager", status: "open",
    reasons: ["The rivals' study needs this client's trade: what they "
      + "sell, in a few words (for example: bakery, dental clinic, car "
      + "rental). Mark this done with the trade as the note; the study "
      + "then runs.", ...answers[0] ? [`The last answer "${answers[0]}" `
      + "names no one field."] : []] });
  return null;
}
