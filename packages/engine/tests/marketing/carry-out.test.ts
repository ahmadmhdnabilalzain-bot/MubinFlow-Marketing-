import { describe, expect, it } from "vitest";
import { MARKETING_NEVER } from "@payroll/contract";
import type { MarketingNeverId } from "@payroll/contract";
import { marketingMayCarryOut } from "../../src/marketing/carry-out";
import type { MarketingCarryInput } from "../../src/marketing/carry-out";
import {
  action, classBy, HASH2, operatorRelease, release, request, uid,
} from "./outward-kit";
import type { Class } from "./outward-kit";

const pub = () => classBy((c) => c.kind === "public"
  && c.level1 === "person" && c.level2 === "person");
const clientFlag = MARKETING_NEVER.find((n) => n.person === "client")!
  .id as MarketingNeverId;
const opFlag = MARKETING_NEVER.find((n) => n.person === "operator")!
  .id as MarketingNeverId;
const noOne = MARKETING_NEVER.find((n) => n.person === "no-one")!
  .id as MarketingNeverId;

function input(c: Class, over: Partial<MarketingCarryInput> = {},
  facts: object = {}): MarketingCarryInput {
  const { action: _a, agent: _g, client: _c, flags: _f, platform: _p,
    item: _i, arabic, amount, ...rest } = request(c, { level: 1, ...facts });
  const own = { ...(amount && c.kind === "paid" ? { amount } : {}),
    ...(arabic !== undefined ? { carriesArabic: arabic } : {}) };
  return { action: action(c, own), facts: rest, flags: [], releases: [],
    ...over };
}
const run = (i: MarketingCarryInput) => marketingMayCarryOut(i);
const code = (i: MarketingCarryInput) => {
  const r = run(i);
  return r.ok ? "ok" : r.code;
};

describe("the decision allows it today", () => {
  it("carries out an action the cell allows alone", () => {
    const c = classBy((x) => x.level1 === "alone" && x.kind === "internal"
      && x.owner !== "all");
    expect(run(input(c))).toEqual({ ok: true, via: "decision",
      basis: "alone" });
  });
  it("re-decides with today's facts: a standing action", () => {
    const c = classBy((x) => x.level2 === "standing" && x.kind === "public"
      && !/reply/.test(x.id));
    const i = input(c, {}, { level: 2 });
    expect(run(i)).toMatchObject({ ok: true, via: "decision",
      basis: "standing" });
    const ended = { ...i.facts.record!, status: "ended" as const };
    const late = { ...i, facts: { ...i.facts, record: ended } };
    expect(code(late)).toBe("no-release");
  });
});

describe("the decision asks for a person", () => {
  const c = pub();
  it("is refused with no release", () => {
    expect(code(input(c))).toBe("no-release");
  });
  it("is carried out by a release of the client for this exact action", () => {
    const r = run(input(c, { releases: [release()] }));
    expect(r).toEqual({ ok: true, via: "release", releases: [uid(3)] });
  });
  it("is carried out by an operator when the class names the operator", () => {
    const o = classBy((x) => x.person === "operator" && x.level1 ===
      "person" && x.kind !== "protective");
    expect(code(input(o, { releases: [release()] })))
      .toBe("release-wrong-person");
    expect(code(input(o, { releases: [operatorRelease()] }))).toBe("ok");
  });
  it.each([
    ["by an agent", { by: { userId: "u", name: "Bot", role: "copywriter" } },
      "release-not-a-person"],
    ["by a member", { by: { userId: "u", name: "M", role: "client-member" } },
      "release-not-a-person"],
    ["for another action", { actions: [{ action: uid(9), payloadHash:
      "a".repeat(64) }] }, "no-release"],
    ["for another payload", { actions: [{ action: uid(1),
      payloadHash: HASH2 }] }, "release-wrong-hash"],
    ["withdrawn", { withdrawnAt: "2026-12-20T10:00:00Z" },
      "release-withdrawn"],
    ["of another client", { client: "other-client" },
      "release-other-client"],
    ["by the other kind of person", { personKind: "operator" },
      "release-not-a-person"],
  ])("refuses a release %s", (_n, over, want) => {
    expect(code(input(c, { releases: [release(over)] }))).toBe(want);
  });
  it("one good release among bad ones is enough", () => {
    const rs = [release({ id: uid(5), withdrawnAt: "2026-12-20T10:00:00Z" }),
      release({ id: uid(6) })];
    expect(run(input(c, { releases: rs }))).toMatchObject({ ok: true,
      releases: [uid(6)] });
  });
});

describe("flags", () => {
  const c = pub();
  const f = (id: MarketingNeverId, at: string) => ({ id, raisedAt: at });
  it("need a release made after the flag was raised", () => {
    const rel = release({ at: "2026-12-20T09:00:00Z" });
    expect(code(input(c, { releases: [rel],
      flags: [f(clientFlag, "2026-12-20T08:00:00Z")] }))).toBe("ok");
    expect(code(input(c, { releases: [rel],
      flags: [f(clientFlag, "2026-12-20T09:00:00Z")] })))
      .toBe("release-before-flag");
    expect(code(input(c, { releases: [rel],
      flags: [f(clientFlag, "2026-12-20T09:30:00Z")] })))
      .toBe("release-before-flag");
  });
  it("a no-one flag is never carried out, whatever the release", () => {
    expect(code(input(c, { releases: [release()],
      flags: [f(noOne, "2026-12-20T08:00:00Z")] }))).toBe("never-automatic");
  });
  it("an operator's flag needs an operator's release", () => {
    const at = "2026-12-20T08:00:00Z";
    const flags = [f(opFlag, at)];
    expect(code(input(c, { releases: [release()], flags })))
      .toBe("no-release");
    expect(code(input(c, { releases: [operatorRelease({ id: uid(4) }),
      release()], flags }))).toBe("ok");
  });
  it("two kinds of flag need both kinds of release", () => {
    const flags = [f(clientFlag, "2026-12-20T08:00:00Z"),
      f(opFlag, "2026-12-20T08:00:00Z")];
    const both = [release(), operatorRelease({ id: uid(4) })];
    expect(code(input(c, { releases: [release()], flags })))
      .toBe("no-release");
    expect(code(input(c, { releases: both, flags }))).toBe("ok");
  });
});

describe("holds and the Arabic check", () => {
  const c = classBy((x) => x.kind === "public" && x.level2 === "standing"
    && !/reply/.test(x.id));
  it("a platform hold needs a release whatever the cell says", () => {
    const i = input(c, {}, { level: 2, holds: ["instagram"] });
    expect(code(i)).toBe("no-release");
    expect(code({ ...i, releases: [release()] })).toBe("ok");
  });
  it("a piece the viewer holds needs the client's release", () => {
    const i = input(c, {}, { level: 2, attentionHold: true });
    expect(code(i)).toBe("no-release");
    expect(code({ ...i, releases: [operatorRelease()] })).toBe(
      "release-wrong-person");
    expect(code({ ...i, releases: [release()] })).toBe("ok");
  });
  it("a piece with Arabic needs the client's release at level 2", () => {
    const i = input(c, {}, { level: 2, arabic: true });
    expect(code(i)).toBe("no-release");
    expect(code({ ...i, releases: [operatorRelease()] })).toBe(
      "release-wrong-person");
    expect(code({ ...i, releases: [release()] })).toBe("ok");
  });
});

describe("what is not carried out", () => {
  const c = pub();
  it("a closed action", () => {
    for (const state of ["done", "failed", "refused", "cancelled"]) {
      const i = input(c, { action: action(c, { state,
        attempts: 1 }) });
      expect(code({ ...i, releases: [release()] })).toBe("action-closed");
    }
  });
  it("an outright refusal is passed on", () => {
    const other = action(c, { agent: "web-developer" });
    expect(code(input(c, { action: other, releases: [release()] })))
      .toBe("not-owner");
    const r = classBy((x) => /reply/.test(x.id) && x.level2 === "standing");
    const i = input(r, {}, { replies: "client" });
    expect(code({ ...i, releases: [release()] }))
      .toBe("replies-not-agents");
  });
  it("an invalid action", () => {
    expect(code(input(c, { action: { id: "x" } as never })))
      .toBe("invalid-request");
  });
  it("a limit is not answered by a release", () => {
    const p = classBy((x) => x.kind === "paid" && x.level2 === "standing"
      && x.owner !== "all");
    const i = input(p, {}, { level: 2, amount: "100.01" });
    expect(code({ ...i, releases: [release()] })).toBe("spend-above-limit");
  });
});
