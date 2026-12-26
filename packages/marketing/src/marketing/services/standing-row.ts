// A row whose cause can last: an answer rests it one day, never for good.
// Still so, or so again, it opens with the answer quoted and how long it
// has stood; new words open it at once, for the answer was to the old.
import type { MarketingStore } from "../ports";
import { marketingHeldAlarm, marketingHeldOver } from "./talks-held";

const DAY_MS = 86_400_000;

/** `text` in `max` characters; what is left out is counted aloud. */
export function marketingShown(text: string, max: number): string {
  if (text.length <= max) return text;
  const room = max - 30;
  return `${text.slice(0, room)}… (+${text.length - room} characters)`;
}

export type MarketingStanding = { subject: string; what: string;
  /** The row's words: `head`, then the answer given, then `why`. */
  head: string; why: string };

/** Raises or brings up the row. "rests" while an answer is a day fresh. */
export async function marketingStandingRow(store: MarketingStore,
  client: string, s: MarketingStanding, at: string):
  Promise<"stands" | "rests" | "failed"> {
  const got = await store.get(client, "alarm", `talk-held/${s.subject}`);
  const row = got.ok ? got.record : undefined;
  const why = marketingShown(s.why, 240);
  const said = row && !row.closedAt ? row.answer
    ?? row.history?.filter((h) => h.answer).at(-1)?.answer : undefined;
  if (row?.answer && !row.closedAt && row.figures.endsWith(why)
    && Date.parse(at) - Date.parse(row.answer.at) < DAY_MS) {
    return "rests";
  }
  const days = said ? Math.floor((Date.parse(said.at)
    - Date.parse(row!.raisedAt)) / DAY_MS) + 1 : 0;
  const note = said ? ` Standing ${days} day${days === 1 ? "" : "s"}; `
    + `answered: "${marketingShown(said.words, 60)}".` : "";
  const figures = marketingShown(`${s.head}${note} ${why}`, 400);
  return await marketingHeldAlarm(store, client, s.subject, s.what,
    figures, at, "run", undefined, "step-stuck") ? "stands" : "failed";
}

/** Closes every open row whose subject starts with `start`. */
export async function marketingRowsOver(store: MarketingStore,
  client: string, start: string, why: string,
  clock: { now: () => Promise<{ ok: boolean; instant?: string }> }) {
  const rows = await store.list(client, "alarm",
    (a) => !a.closedAt && a.subject.startsWith(start));
  if (!rows.ok || rows.records.length === 0) return;
  const now = await clock.now();
  if (!now.ok) return;
  for (const { record } of rows.records) {
    await marketingHeldOver(store, client, record.subject, why,
      now.instant!);
  }
}
