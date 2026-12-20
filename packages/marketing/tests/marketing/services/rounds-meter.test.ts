import { describe, expect, it } from "vitest";
import {
  marketingRoundsHold, marketingRoundsOnReturn, marketingRoundsRows,
  marketingRoundsSold,
} from "../../../src/marketing/services/rounds-meter";

const doc = (artifact: string, version: number, status: string,
  more: Record<string, unknown> = {}, body: unknown = {}) => ({
  client: "c1", body, envelope: { artifact, version, status, ...more },
  ...(more.key === undefined ? {} : { key: more.key }) }) as never;
const proposal = (rounds: unknown) => doc("proposal", 1, "signed-off", {},
  { assumptions: { approvals: { feedbackRounds: rounds } } });
const piece = (returns: number, version = returns + 1) =>
  doc("copy-deliverable", version, "changes-requested", { returns });
const order = (status = "signed-off") => doc("request-routing", 1, status);
const submit = { kind: "submit", artifact: "copy-deliverable", version: 3,
  by: "copywriter" } as Record<string, unknown>;
const steps = (...s: Record<string, unknown>[]) => s as never;

describe("rounds sold", () => {
  it("is the latest signed proposal's count", () => {
    expect(marketingRoundsSold([proposal(2)])).toBe(2);
    expect(marketingRoundsSold([doc("proposal", 1, "draft", {},
      { assumptions: { approvals: { feedbackRounds: 2 } } })])).toBeNull();
    expect(marketingRoundsSold([proposal({ notSet: true })])).toBeNull();
  });
});

describe("the rows", () => {
  it("states each returned piece against what was sold", () => {
    const at = (n: number) => marketingRoundsRows([proposal(5),
      piece(n)])[0]?.state;
    expect([1, 3, 4, 5, 6].map(at))
      .toEqual(["ok", "ok", "near", "limit", "held"]);
  });
  it("has no row without a signed proposal or a return", () => {
    expect(marketingRoundsRows([piece(3)])).toEqual([]);
    expect(marketingRoundsRows([proposal(2), piece(0)])).toEqual([]);
  });
});

describe("a scope of two rounds", () => {
  it("holds the third return's revision; no signed order releases it",
    () => {
      const held = (docs: unknown[]) => marketingRoundsHold(docs as never,
        steps(submit)).length === 0;
      expect(held([proposal(2), piece(1)])).toBe(false);
      expect(held([proposal(2), piece(2)])).toBe(false);
      expect(held([proposal(2), piece(3)])).toBe(true);
      expect(held([proposal(2), piece(3), order("draft")])).toBe(true);
      // planted fault: a signed order must never buy a round (4qr, 4qy)
      expect(held([proposal(2), piece(3), order()])).toBe(true);
      expect(held([proposal(2), piece(3), order(), order()])).toBe(true);
    });
  it("holds only the maker's step, and only that piece", () => {
    const other = { ...submit, artifact: "post-copy" };
    const docs = [proposal(2), piece(3)] as never[];
    expect(marketingRoundsHold(docs, steps(other))).toHaveLength(1);
    const review = { ...submit, kind: "review" };
    expect(marketingRoundsHold(docs, steps(review))).toHaveLength(1);
  });
});

function fake(docs: unknown[]) {
  const alarms: Record<string, unknown>[] = [];
  const ops = { list: async () => ({ ok: true, records:
    docs.map((record) => ({ record })) }),
  create: async (_c: string, _k: string, r: Record<string, unknown>) => {
    const key = `${r.kind}/${r.subject}`;
    if (alarms.some((a) => `${a.kind}/${a.subject}` === key)) {
      return { ok: false };
    }
    alarms.push(r);
    return { ok: true };
  } };
  const ports = { clock: { now: async () => ({ ok: true,
    instant: "2026-12-07T08:00:00.000Z" }) } };
  const raise = (returns: number) => marketingRoundsOnReturn(ports as never,
    ops as never, "c1", { artifact: "copy-deliverable" });
  return { alarms, ops, raise };
}

describe("the alarm on a return", () => {
  it("raises at the second return of two, saying there is no third round",
    async () => {
      const f = fake([proposal(2), piece(1)]);
      expect(await f.raise(1)).toEqual([]);
      const g = fake([proposal(2), piece(2)]);
      expect(await g.raise(2)).toEqual(["rounds-limit"]);
      const [a] = g.alarms;
      expect(a).toMatchObject({ owner: "account-manager",
        subject: "copy-deliverable" });
      expect(String(a!.figures)).toMatch(/no further round/);
      expect(String(a!.figures)).not.toMatch(/signed|pays|paid/i);
      expect(String(a!.clientWords)).toMatch(/no third round/);
    });
  it("raises at 80 per cent, and each kind only once", async () => {
    const f = fake([proposal(5), piece(4)]);
    expect(await f.raise(4)).toEqual(["rounds-near"]);
    expect(await f.raise(4)).toEqual([]);
    expect(f.alarms).toHaveLength(1);
  });
});
