import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_CLASS_PAYLOADS,
  MARKETING_PAYLOAD_OPERATION,
} from "@payroll/contract";
import { marketingDecideAction } from "../../src/marketing/release";
import {
  marketingMayCarryOut,
  marketingMayCarryOutBatch,
} from "../../src/marketing/carry-out";
import { marketingDue } from "../../src/marketing/due";
import {
  action, classBy, classes, operatorRelease, record, release, request,
  spendFacts, TODAY, uid, usage,
} from "./outward-kit";
import type { Class } from "./outward-kit";

type Reply = "client" | "agents" | null | undefined;
const SETTINGS: Reply[] = ["client", null, undefined];
const replying = (p: string) => ["reply", "moderate"].includes(
  (MARKETING_PAYLOAD_OPERATION as Record<string, string | null>)[p] ?? "");
const carriers = classes.filter((c) => c.inProduct
  && (MARKETING_CLASS_PAYLOADS as unknown as Record<string,
  { payload: string }[]>)[
    c.id]!.some((x) => replying(x.payload)));
const payloadOf = (c: Class) => (MARKETING_CLASS_PAYLOADS as unknown as
  Record<string, { payload: string }[]>)[c.id]!.find((x) =>
  replying(x.payload))!.payload;

const act = (c: Class, type: string, over: object = {}) => action(c, {
  payload: { type, ref: uid(2), hash: "a".repeat(64) }, ...over });
/** A decide request with the setting as given, absent when undefined. */
function ask(c: Class, setting: Reply, extra: object = {}) {
  const r = { ...request(c, { level: 2 }), ...extra } as Record<string,
    unknown>;
  if (setting === undefined) delete r.replies;
  else r.replies = setting;
  return r as never;
}
function facts(c: Class, replies: Reply, level: 1 | 2) {
  const { action: _a, agent: _g, client: _c, flags: _f, platform: _p,
    item: _i, arabic: _r, amount: _m, ...rest } = request(c, { level,
    ...(replies === undefined ? {} : { replies }) });
  if (replies === undefined) delete (rest as { replies?: unknown }).replies;
  return rest;
}
const refused = (r: { ok: boolean; code?: string }) =>
  !r.ok && r.code === "replies-not-agents";

describe("the carriers are what the contract says", () => {
  it("includes a class outside the fixed list", () => {
    expect(carriers.map((c) => c.id)).toContain("restart-social-after-stop");
    expect(carriers.length).toBeGreaterThanOrEqual(4);
  });
});

describe.each(carriers.map((c) => [c.id, c] as const))("%s", (_id, c) => {
  const type = payloadOf(c);
  describe.each(SETTINGS.map((s) => [String(s), s] as const))(
    "replies is %s", (_n, setting) => {
      it("decide refuses a reply or a moderation", () => {
        const r = marketingDecideAction(ask(c, setting,
          { payloadType: type }));
        expect(refused(r)).toBe(true);
      });
      it("decide with no payload type is cautious for a class that may "
        + "carry one", () => {
        const r = marketingDecideAction(ask(c, setting));
        expect(refused(r)).toBe(true);
      });
      it("carry-out refuses, with a release too", () => {
        const r = marketingMayCarryOut({ action: act(c, type),
          facts: facts(c, setting, 1) as never, flags: [],
          releases: [release(), operatorRelease({ id: uid(4) })] });
        expect(refused(r)).toBe(true);
      });
      it("the batch refuses", () => {
        const r = marketingMayCarryOutBatch({ items: [{ action:
          act(c, type), facts: facts(c, setting, 1) as never, flags: [],
        releases: [release()] }], usage: [] });
        expect(r.ok && refused(r.results[0]!.answer)).toBe(true);
      });
      it("due holds it", () => {
        const a = act(c, type, { dueAt: "2026-12-20T08:00:00Z" });
        const r = marketingDue({ now: "2026-12-20T10:00:00Z",
          today: "2026-12-20", actions: [a], lastServed: [], shared: [],
          connections: [{ client: "test-client", platform: "instagram",
            state: "linked" }],
          daily: [{ client: "test-client", platform: "instagram",
            limit: 9, doneToday: 0 }],
          replies: setting === undefined ? [] : [{ client: "test-client",
            replies: setting }],
          ...(c.kind === "paid" ? { spend: spendFacts() } : {}) } as never);
        expect(r.ok && r.now).toEqual([]);
        expect(r.ok && r.held[0]).toMatchObject({
          code: "replies-not-agents" });
      });
    });
  it("the agents' setting lifts the reply rule", () => {
    const r = marketingDecideAction({ ...request(c, { level: 2,
      replies: "agents" }), payloadType: type } as never);
    expect(refused(r)).toBe(false);
  });
});

describe("what the action does decides, not its class", () => {
  const c = classes.find((x) => x.id === "restart-social-after-stop")!;
  it("a post under that class is not a reply", () => {
    const r = marketingDecideAction({ ...request(c, { level: 2,
      replies: "client" }), payloadType: "post" } as never);
    expect(refused(r)).toBe(false);
  });
  it("a reply under any class is refused: the payload says so", () => {
    const other = classBy((x) => x.kind === "public"
      && x.level2 === "standing" && !/reply/.test(x.id));
    const r = marketingDecideAction({ ...request(other, { level: 2,
      replies: "client" }), payloadType: "reply" } as never);
    expect(refused(r)).toBe(true);
  });
  it("due lets a post through while the setting is not chosen", () => {
    const a = act(c, "post", { dueAt: "2026-12-20T08:00:00Z" });
    const r = marketingDue({ now: "2026-12-20T10:00:00Z",
      today: "2026-12-20", actions: [a], lastServed: [], shared: [],
      connections: [{ client: "test-client", platform: "instagram",
        state: "linked" }], replies: [],
      daily: [{ client: "test-client", platform: "instagram", limit: 9,
        doneToday: 0 }] } as never);
    expect(r.ok && r.now).toEqual([a.id]);
  });
});

describe("no reply or moderation is ever allowed without the agents' "
  + "setting", () => {
  it("not by a release, not by a standing record", () => {
    fc.assert(fc.property(fc.constantFrom(...carriers),
      fc.constantFrom(...SETTINGS), fc.constantFrom(0, 1, 2),
      fc.constantFrom("client", "operator", "both", "none"),
      fc.boolean(), (c, setting, level, who, withRecord) => {
        const rels = who === "none" ? [] : [
          ...(who !== "operator" ? [release()] : []),
          ...(who !== "client" ? [operatorRelease({ id: uid(4) })] : [])];
        const rec = c.standing && withRecord ? record(c, {
          level: level === 2 ? 2 : 1 }) : undefined;
        const f = { ...facts(c, setting, 1), level,
          ...(rec ? { record: rec, usage: usage(rec) } : {}) };
        const r = marketingMayCarryOut({ action: act(c, payloadOf(c)),
          facts: f as never, flags: [], releases: rels });
        expect(r.ok).toBe(false);
        void TODAY;
      }), { numRuns: 2000 });
  });
});
