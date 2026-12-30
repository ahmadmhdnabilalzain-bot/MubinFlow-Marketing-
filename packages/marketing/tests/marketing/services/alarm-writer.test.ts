// A held row always has something that takes its answer. The type refuses
// a call that names neither a shelf nor a talk's own subject; and a row
// written past the type is filed with "run", never refused, never lost.
import { MarketingAlarm } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore,
} from "../../../src/marketing";
import { marketingHeldAlarm } from
  "../../../src/marketing/services/talks-held";

const C = "c1", AT = "2026-12-20T09:00:00.000Z";
const row = (subject: string) => ({ client: C, kind: "talk-held", subject,
  raisedAt: AT, answerBy: "2026-12-21T09:00:00.000Z",
  figures: 'a thing is not done; we "run" it', clientWords: "Held.",
  owner: "account-manager" });
type Loose = (...a: unknown[]) => Promise<boolean>;
const writer = marketingHeldAlarm as unknown as Loose;

// never run: the typecheck itself is the test
export const planted = async () => {
  const store = marketingMemoryStore();
  // @ts-expect-error no shelf, and not a talk's own subject
  await marketingHeldAlarm(store, C, "order 1", "o", "f", AT);
  const run = "order 2";
  // @ts-expect-error the word "run" elsewhere names no shelf
  await marketingHeldAlarm(store, C, run, "run", "run", AT);
  // @ts-expect-error a neighbour's shelf is not this row's
  await Promise.all([marketingHeldAlarm(store, C, "a", "a", "f", AT),
    marketingHeldAlarm(store, C, "b", "b", "f", AT, "run",
      "account-manager")]);
};

/** A shelf left out; the owner, which nothing forgives, named. */
const BARE = [undefined, "account-manager"] as const;

const PLANTED: [string, (s: ReturnType<typeof marketingMemoryStore>)
  => Promise<unknown>][] = [
  ["straight to the store", (s) => s.create(C, "alarm", row("order 1"))],
  ["a writer under another name", (s) =>
    writer(s, C, "order 1", "o", "f", AT, ...BARE)],
  ["the word run elsewhere in the call", (s) =>
    writer(s, C, "order 1", "run", "run", AT, ...BARE)],
  ["a neighbour in one Promise.all", (s) => Promise.all([
    writer(s, C, "order 1", "o", "f", AT, ...BARE),
    writer(s, C, "order 2", "o", "f", AT, "run", "account-manager")])],
  ["a subject passed in as a parameter", (s) =>
    (async (subject: string) =>
      writer(s, C, subject, "o", "f", AT, ...BARE))("order 1")],
  ["a caller with no types at all", (s) => s.create(C, "alarm",
    JSON.parse(JSON.stringify(row("order 1"))) as never)],
];

describe("a row whose writer named no shelf", () => {
  it.each(PLANTED)("can be answered: %s", async (_n, write) => {
    const s = marketingMemoryStore();
    await write(s);
    const got = await s.get(C, "alarm", "talk-held/order 1");
    expect(got).toMatchObject({ ok: true,
      record: { shelf: "run", shelfForgotten: true } });
    expect(await marketingAnswerAlarm(s, C, "talk-held", "order 1", AT,
      "account-manager", { kind: "reason", words: "seen" }))
      .toEqual({ ok: true });
  });

  it("is left alone on a talk's own row, by its field", () => {
    expect(MarketingAlarm.parse({ ...row("talk t1"), ofTalk: "t1" }).shelf)
      .toBeUndefined();
  });

  it("is filed whatever its subject starts with", () => {
    for (const subject of ["talk t1", "act on this", "cancelled plan"]) {
      expect(MarketingAlarm.parse(row(subject)).shelf).toBe("run");
    }
  });
});
