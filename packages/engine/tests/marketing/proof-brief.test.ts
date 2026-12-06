import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_NEVER,
  MARKETING_STANDING_RELEASES,
} from "@payroll/contract";
import type { MarketingNeverId } from "@payroll/contract";
import { marketingMayCarryOut } from "../../src/marketing/carry-out";
import {
  action, classes, CLIENT, operatorRelease, record, release, spendFacts,
  TODAY, uid, usage,
} from "./outward-kit";
import type { Class } from "./outward-kit";

/* Written from the brief's sentence alone: "nothing of kind public,
 * paid, sent-to-people, live-change or sent-to-client is allowed
 * without a fitting record or a matching person's release". Its own
 * small idea of "fitting", sharing no rule code with the engine. */
const DECISION_FLOOR = 100;
const PERSON_FLOOR = 1000;
const KINDS = ["public", "paid", "sent-to-people", "live-change",
  "sent-to-client"];
const live = classes.filter((c) => c.inProduct && KINDS.includes(c.kind));
const never = (p: string) => MARKETING_NEVER.filter((n) => n.person === p)
  .map((n) => n.id as MarketingNeverId);
const FLAG_AT = "2026-12-20T07:00:00Z";

const states = fc.constantFrom({}, {}, {}, {}, { platforms: " , " },
  { platforms: "tiktok" }, { platforms: "instagram" },
  { channels: "tiktok" }, { channels: " , " },
  { slots: ";" }, { slots: "slot-9" });
const some = fc.constantFrom(false, false, false, true);
const spoil = fc.constantFrom(null, null, null, null, null, null, null,
  { status: "ended" },
  { end: "2026-12-19" }, { client: "other-client" }, { level: 2 },
  { limits: { budgetCap: "1.00" } }, { limits: undefined });
const relFlaw = fc.constantFrom(null, null,
  { by: { userId: "u", name: "Bot", role: "copywriter" } },
  { by: { userId: "u", name: "M", role: "client-member" } },
  { actions: [{ action: uid(9), payloadHash: "a".repeat(64) }] },
  { actions: [{ action: uid(1), payloadHash: "b".repeat(64) }] },
  { withdrawnAt: "2026-12-20T09:30:00Z" }, { client: "other-client" },
  { at: "2026-12-20T06:00:00Z" });

const arb = fc.record({
  c: fc.constantFrom(...live), level: fc.constantFrom(0, 1, 2, 2, 2) as
    fc.Arbitrary<0 | 1 | 2>,
  flags: fc.record({ client: some, operator: some, noOne: some }),
  arabic: some, arabicCheck: fc.option(fc.boolean(),
    { nil: undefined }), piece: fc.boolean(),
  hasRecord: fc.constantFrom(true, true, true, false), spoil, states,
  hasUsage: fc.constantFrom(true, true, true, false),
  spent: fc.integer({ min: 0, max: 100_000 }),
  clientRel: relFlaw, opRel: relFlaw, hasClientRel: fc.boolean(),
  hasOpRel: fc.boolean(), amount: fc.integer({ min: 0, max: 20_000 }),
});
type Case = typeof arb extends fc.Arbitrary<infer T> ? T : never;
const money = (n: number) =>
  `${Math.floor(n / 100)}.${String(n % 100).padStart(2, "0")}`;

function build(k: Case) {
  const c: Class = k.c;
  const flags: MarketingNeverId[] = [
    ...(k.flags.client ? [never("client")[0]!] : []),
    ...(k.flags.operator ? [never("operator")[0]!] : []),
    ...(k.flags.noOne ? [never("no-one")[0]!] : [])];
  const rec = k.hasRecord && c.standing !== null ? record(c, {
    level: MARKETING_STANDING_RELEASES.find((s) => s.id === c.standing)!
      .fromLevel === 2 ? 2 : k.level === 2 ? 2 : 1,
    states: { ...record(c).states, ...k.states }, ...(k.spoil ?? {}) })
    : undefined;
  const amount = money(k.amount);
  const facts = { level: k.level, today: TODAY, replies: "agents" as
    const, totalEnforced: true, holds: [],
    ...(k.arabicCheck === undefined ? {} : { arabicCheck: k.arabicCheck }),
    clientReleasedPiece: k.piece, spend: spendFacts(),
    ...(rec ? { record: rec } : {}),
    ...(rec && k.hasUsage ? { usage: usage(rec, { amountSpent:
      money(k.spent) }) } : {}) };
  const rels = [
    ...(k.hasClientRel ? [release({ id: uid(31), ...(k.clientRel ?? {}) })]
      : []),
    ...(k.hasOpRel ? [operatorRelease({ id: uid(32),
      ...(k.opRel ?? {}) })] : [])];
  const own = { ...(c.kind === "paid" ? { amount } : {}),
    ...(c.kind === "public" || c.kind === "paid"
      ? { carriesArabic: k.arabic } : {}) };
  return { c, flags, rec, facts, rels, own, amount };
}

/** A release that is a person's, of this exact action, in force. */
function valid(r: ReturnType<typeof release>, kind: string,
  flags: MarketingNeverId[]): boolean {
  const role = r.by.role === "client-owner" ? "client"
    : r.by.role === "operator" ? "operator" : null;
  return role === kind && r.personKind === kind && r.client === CLIENT
    && r.withdrawnAt === undefined
    && r.actions.some((a) => a.action === uid(1)
      && a.payloadHash === "a".repeat(64))
    && (flags.length === 0 || r.at > FLAG_AT);
}

/** The record is the class's kind, the client's, live, in dates, not
 * above the level, within its limits, and names this platform. */
function fitting(rec: ReturnType<typeof record>, c: Class, level: number,
  amount: string, spent: string | undefined): boolean {
  const kind = MARKETING_STANDING_RELEASES.find((s) => s.id === c.standing)!;
  const must: readonly string[] = kind.mustState;
  const cap = rec.limits?.budgetCap;
  const total = Number(amount.replace(".", ""))
    + Number((spent ?? "0.00").replace(".", ""));
  return rec.kind === c.standing && rec.client === CLIENT
    && rec.status === "active" && TODAY >= rec.start && TODAY <= rec.end
    && rec.level <= level
    && ["platforms", "channels"].every((w) => !must.includes(w)
      || (rec.states[w] ?? "").split(/[,;]/).map((x) => x.trim()
        .toLowerCase()).includes("instagram"))
    && (c.kind !== "paid" || (cap !== undefined
      && total <= Number(cap.replace(".", ""))));
}

describe("nothing outward is allowed without a record or a person", () => {
  it("holds for random actions, records, flags, Arabic and releases", () => {
    const seen = { decision: 0, person: 0 };
    const prop = fc.property(arb, (k) => {
      const { c, flags, rec, facts, rels, own, amount } = build(k);
      const out = marketingMayCarryOut({ action: action(c, own), facts, flags:
        flags.map((id) => ({ id, raisedAt: FLAG_AT })), releases: rels });
      if (!out.ok) return;
      expect(k.flags.noOne).toBe(false);
      if (out.via === "decision") {
        seen.decision += 1;
        expect(c.standing).not.toBeNull();
        expect(flags).toEqual([]);
        expect(rec).toBeDefined();
        expect(fitting(rec!, c, k.level, c.kind === "paid" ? amount : "0.00",
          facts.usage?.amountSpent)).toBe(true);
        expect(k.level).toBeGreaterThan(0);
        if (c.kind === "public" || c.kind === "paid") {
          expect(!k.arabic || k.arabicCheck === false || k.piece).toBe(true);
        }
      } else {
        seen.person += 1;
        const need = new Set<string>([
          ...(k.flags.client ? ["client"] : []),
          ...(k.flags.operator ? ["operator"] : [])]);
        for (const kind of need) {
          expect(rels.some((r) => valid(r, kind, flags))).toBe(true);
        }
        expect(rels.some((r) => valid(r, "client", flags)
          || valid(r, "operator", flags))).toBe(true);
        if ((c.kind === "public" || c.kind === "paid") && k.arabic
          && k.arabicCheck !== false && !k.piece) {
          expect(rels.some((r) => valid(r, "client", flags))).toBe(true);
        }
      }
    });
    // Random draws explore; one fixed draw makes the coverage counts
    // below the same on every run, whatever the clock or the machine.
    fc.assert(prop, { numRuns: 10000 });
    seen.decision = 0;
    seen.person = 0;
    fc.assert(prop, { seed: 20261206, numRuns: 30000 });
    expect(seen.decision).toBeGreaterThan(DECISION_FLOOR);
    expect(seen.person).toBeGreaterThan(PERSON_FLOOR);
  });
});
