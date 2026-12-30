import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import {
  marketingApplyMove,
  marketingFactsAgree,
  marketingIsMajor,
  marketingKnownMove,
  marketingLastDate,
  marketingMoveProblem,
} from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import { marketingLifecycleRow } from "../../src/marketing/common";
import {
  clientReleased, ownApproval, DAY0, TODAY, entries, envelope, facts,
  plain, releaserOf,
  signer,
} from "./helpers";
import type { Entry } from "./helpers";

const shown = entries.filter((e) => e.inProduct
  && marketingLifecycleRow(e.id)?.releasedBy === "show");
const release = (over: object = {}): MarketingMove => ({ kind: "release",
  by: "Layla", date: TODAY, level: 1, ...over }) as never;
const signed = (e: Entry) => envelope(e, { status: "signed-off",
  signOff: { by: signer(e), date: DAY0 },
  ...(e.id === clientReleased().id ? { clientApproval: ownApproval }
    : {}) });
const code = (r: { ok: boolean; code?: string }) => r.ok ? "ok" : r.code;

describe("a document released by being shown is not released by a person",
  () => {
    it("there are four", () => expect(shown.length).toBe(4));
    it.each(shown.map((e) => [e.id]))("%s", (id) => {
      const e = entries.find((x) => x.id === id)!;
      const env = e.signOff === null ? envelope(e) : signed(e);
      expect(code(marketingApplyMove(env, release(), facts(e))))
        .toBe("released-by-show");
    });
    it("4qp: the seat's release of an ordinary document works, a "
      + "human's is refused", () => {
      const e = plain();
      expect(marketingApplyMove(signed(e), release({ by: releaserOf(e) }),
        facts(e)).ok).toBe(true);
      expect(code(marketingApplyMove(signed(e), release(), facts(e))))
        .toBe("wrong-actor");
    });
    it("an agent never releases a client's document", () => {
      const e = clientReleased();
      expect(code(marketingApplyMove(signed(e), release({
        by: e.producer }), facts(e)))).toBe("not-a-person");
    });
  });

describe("an agent's name in any spelling is not a person", () => {
  const e = clientReleased();
  it.each(["account-manager ", "ACCOUNT-MANAGER", " Account-Manager",
    "ａｃｃｏｕｎｔ-ｍａｎａｇｅｒ", "account-manager\n"])("%j", (by) => {
    expect(code(marketingApplyMove(signed(e), release({ by }), facts(e))))
      .toBe("not-a-person");
  });
  it("an ordinary name is a person", () => {
    expect(marketingApplyMove(signed(e), release({ by: "Layla Hassan" }),
      facts(e)).ok).toBe(true);
  });
});

describe("nothing in the status module throws", () => {
  const boom = () => { throw new Error("hostile"); };
  const proxy = () => new Proxy({}, { get: boom, has: boom, ownKeys: boom,
    getOwnPropertyDescriptor: boom, getPrototypeOf: boom });
  const e = plain();
  it("marketingApplyMove", () => {
    const env = signed(e);
    for (const args of [[null, release(), facts(e)], [env, null, facts(e)],
      [env, release(), null], [env, proxy(), facts(e)],
      [env, release(), { ...facts(e), requiredReviewers: "x" }],
      [env, release(), proxy()], [proxy(), release(), facts(e)]]) {
      const r = (marketingApplyMove as (...a: unknown[]) => unknown)(...args);
      expect(r).toMatchObject({ ok: false });
    }
  });
  it("the helpers", () => {
    expect(() => marketingFactsAgree(null as never, null as never))
      .not.toThrow();
    expect(marketingFactsAgree(null as never, { major: true })).toBe(false);
    expect(() => marketingKnownMove(proxy())).not.toThrow();
    expect(() => marketingMoveProblem(proxy())).not.toThrow();
    expect(marketingMoveProblem(proxy())).toEqual(expect.any(String));
    expect(() => marketingIsMajor(null as never)).not.toThrow();
    expect(() => marketingLastDate(null as never)).not.toThrow();
  });
});

describe("our plan documents after payment (ruling 5dw)", () => {
  const PLAN = [["budget-allocation", "managing-director"],
    ["creative-direction", "account-manager"],
    ["content-calendar", "account-manager"],
    ["community-rules", "account-manager"],
    ["paid-media-plan", "performance-lead"]] as const;
  it.each(PLAN)("%s: released by its signing manager, never the maker, "
    + "and asks the client nothing", (id, seat) => {
    const row = marketingLifecycleRow(id)!;
    const e = MARKETING_ARTIFACTS.find((a) => a.id === id)!;
    expect(row).toMatchObject({ clientApproval: "none",
      releasedBy: "agent", releaseSeat: seat });
    expect(e.signOff).toBe(seat);
    expect(seat).not.toBe(e.producer);
  });
  it("what the client says yes to is untouched", () => {
    for (const id of ["logo-routes", "website-concept",
      "website-motion-choice", "agency-recommendation"] as const) {
      expect(marketingLifecycleRow(id)?.clientApproval, id).not.toBe("none");
    }
  });
});
