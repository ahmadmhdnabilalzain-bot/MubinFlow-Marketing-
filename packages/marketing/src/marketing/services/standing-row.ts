// A row whose cause can last: an answer rests it one day, never for good.
// Still so, or so again, it opens with the answer quoted and how long it
// has stood; new words open it at once, for the answer was to the old.
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import { createHash } from "node:crypto";
import type { MarketingStore } from "../ports";
import { marketingHeldAlarm, marketingHeldOver } from "./talks-held";

const DAY_MS = 86_400_000;

/** `text` in `max` characters, ending at a whole word; what is left out is
 * counted aloud and stays on record. */
export function marketingShown(text: string, max: number): string {
  if (text.length <= max) return text;
  const room = max - 30;
  // one word longer than the row is the only thing ever parted
  const space = text.lastIndexOf(" ", room);
  const at = space > 0 ? space : room;
  return `${text.slice(0, at)}… (+${text.length - at} characters) on record`;
}

export type MarketingStanding = { subject: string; what: string;
  /** The row's words: `head`, then the answer given, then `why`. */
  head: string; why: string;
  /** The order the row is about, or its job: an answer wakes that one. */
  order?: string | undefined };

/** What a caller with much to say puts in one row's `why`. */
export const MARKETING_STANDING_WHY = 240;

/** The fullest note of the wait that still leaves `why` whole. */
function figuresOf(head: string, why: string, days: number,
  said: string | undefined): string {
  const count = said === undefined ? ""
    : ` Standing ${days} day${days === 1 ? "" : "s"}`;
  const notes = said === undefined ? [""]
    : [`${count}; answered: "${marketingShown(said, 60)}".`,
      `${count}.`, ""];
  const whole = notes.map((n) => `${head}${n} ${why}`)
    .find((f) => f.length <= 400);
  return whole ?? marketingShown(`${head} ${why}`, 400);
}

/** Raises or brings up the row. "rests" while an answer is a day fresh. */
export async function marketingStandingRow(store: MarketingStore,
  client: string, s: MarketingStanding, at: string):
  Promise<"stands" | "rests" | "failed"> {
  const got = await store.get(client, "alarm", `talk-held/${s.subject}`);
  const row = got.ok ? got.record : undefined;
  // the matter by key: a row's words may move or be shortened
  const cause = createHash("sha256").update(s.why).digest("hex");
  if (row?.answer && !row.closedAt && row.cause === cause
    && Date.parse(at) - Date.parse(row.answer.at) < DAY_MS) {
    return "rests";
  }
  const said = row && !row.closedAt ? row.answer
    ?? row.history?.filter((h) => h.answer).at(-1)?.answer : undefined;
  const days = said ? Math.floor((Date.parse(at)
    - Date.parse(row!.raisedAt)) / DAY_MS) : 0;
  const figures = figuresOf(s.head, s.why, days, said?.words);
  return await marketingHeldAlarm(store, client, s.subject, s.what,
    figures, at, "run", HELD_TO, "step-stuck", cause, undefined, s.order)
    ? "stands" : "failed";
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

/** A verdict's words that found no talk, kept in as many rows as they
 * need: no character is left out. */
export async function marketingNoTalkRows(store: MarketingStore,
  client: string, of: string, words: string, at: string) {
  const parts = words.match(new RegExp(
    `[\\s\\S]{1,${MARKETING_STANDING_WHY}}`, "gu"))!;
  for (const [n, part] of parts.entries()) {
    await marketingStandingRow(store, client, {
      subject: `no-talk ${of} ${n + 1}`, what: "a verdict found no talk",
      head: "a verdict found no talk:", why: part }, at);
  }
}
