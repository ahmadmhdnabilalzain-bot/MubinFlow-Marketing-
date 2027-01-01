// LEDGER 5dp: what a ruler reads of a matter with no job: the words of the
// paid order running on its date. Two or none are held. Eight cases.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "../../../src/marketing/memory/store";
import { marketingRulerWords }
  from "../../../src/marketing/services/talk-seen";

type Row = { service?: string; paid?: string; start?: string;
  state?: string; closed?: string };
const WORDS = ["FIRST", "SECOND"];

function store(rows: Row[]) {
  const job = (n: number) => `C-0001-J00${n + 1}`;
  const paid = (r: Row) => `${r.paid ?? "2026-11-01"}T09:00:00.000Z`;
  const service = (r: Row) => r.service ?? "website";
  const kinds: Record<string, object[]> = {
    job: rows.map((_, n) => ({ number: job(n), order: `o${n + 1}` })),
    "signup-order": rows.map((r, n) => ({ id: `o${n + 1}`,
      state: r.state ?? "paid", service: service(r), paidAt: paid(r),
      period: { start: r.start ?? "2026-11-01", days: 30 } })),
    "job-history": rows.flatMap((r, n) => r.closed ? [{ seq: 1,
      jobNumber: job(n), kind: "closed",
      at: `${r.closed}T09:00:00.000Z` }] : []),
    "intake-chat": rows.map((r, n) => ({ client: "c1", order: `o${n + 1}`,
      service: service(r), turns: [{ from: "client", text: WORDS[n],
        at: paid(r) }] })) };
  return new Proxy(marketingMemoryStore(), { get: (s, k) => k !== "list"
    ? Reflect.get(s, k) : (c: string, kind: string, keep?: never) =>
      kind in kinds
        ? Promise.resolve({ ok: true, records: kinds[kind]!
          .filter((x) => !keep || (keep as (v: object) => boolean)(x))
          .map((record) => ({ record, version: 1 })) })
        : s.list(c, kind as never, keep) });
}
const live = { paid: "2026-11-01" };
const closed = { paid: "2026-09-01", closed: "2026-10-01" };
const social = (start: string, paid: string) =>
  ({ service: "organic-social", start, paid });
const renewed = [social("2026-11-01", "2026-10-25"),
  social("2026-12-01", "2026-11-25")];

type Case = [string, Row[], string, string | undefined, string];
const CASES: Case[] = [
  ["live and closed, today", [closed, live], "website", "2026-11-10",
    "SECOND"],
  ["live and closed, in the closed one's time", [closed, live], "website",
    "2026-09-15", "FIRST"],
  ["paid and unpaid", [live, { state: "awaiting-payment" }], "website",
    "2026-11-10", "FIRST"],
  ["renewal, before the change", renewed, "organic-social", "2026-11-28",
    "FIRST"],
  ["renewal, after the change", renewed, "organic-social", "2026-12-02",
    "SECOND"],
  ["a second order beside it", [live, social("2026-11-01", "2026-11-01")],
    "organic-social", "2026-11-10", "SECOND"],
  ["two of one service overlapping", [live, live], "website",
    "2026-11-10", "held"],
  ["no order at that date", [live, live], "website", "2026-08-01", "held"],
  ["date unknown, one order", [live], "website", undefined, "FIRST"],
  ["date unknown, live and closed", [closed, live], "website", undefined,
    "held"],
];

describe("the ruler's words by the orders on a date", () => {
  it.each(CASES)("%s", async (_name, rows, service, on, want) => {
    const read = marketingRulerWords(store(rows) as never, "c1", undefined,
      {}, [], false, { service, on, matter: "talk-1" });
    if (want === "held") {
      await expect(read).rejects.toThrow(/orders cannot be told/);
      return;
    }
    const shown = await read;
    expect(shown).toContain(want);
    expect(shown).not.toContain(WORDS.find((w) => w !== want));
  });
});
