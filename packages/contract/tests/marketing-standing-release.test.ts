import { describe, expect, it } from "vitest";
import { MARKETING_STANDING_RELEASES as KINDS } from "../src/marketing-policy";
import {
  MarketingStandingRelease,
  marketingStatedWords,
} from "../src/marketing-standing-release";
import { firstIssuePath, withPath } from "./marketing-fixture";

type Kind = (typeof KINDS)[number];
function pick(pred: (k: Kind) => boolean): Kind {
  const k = KINDS.find(pred);
  if (!k) throw new Error("the policy data has no such kind");
  return k;
}
const kind = pick((k) => k.basedOn !== null && k.fromLevel === 2);
const states = Object.fromEntries(
  marketingStatedWords(kind.id).map((w) => [w, `We state ${w}.`]));
const good = {
  id: "clinic-standing-release",
  kind: kind.id,
  client: "test-clinic",
  owner: kind.owner,
  basedOn: { artifact: kind.basedOn, version: 1 },
  states,
  limits: { budgetCap: "5000.00", perActionCap: "500.00", perDay: 3 },
  level: 2,
  start: "2027-01-01",
  end: "2027-06-30",
  releasedBy: { name: "Layla", role: "Account director" },
  releasedOn: "2026-12-20",
  status: "active",
};
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingStandingRelease, withPath(good, p, v));
const ok = (v: unknown) => MarketingStandingRelease.safeParse(v).success;

describe("standing release record", () => {
  it("accepts a whole record, and one without limits or base", () => {
    expect(ok(good)).toBe(true);
    const bare = withPath(withPath(good, "limits", undefined), "basedOn",
      undefined);
    const free = pick((k) => k.basedOn === null);
    expect(ok(bare)).toBe(false);
    expect(ok({ ...withPath(bare, "kind", free.id), owner: free.owner,
      level: 2, states: Object.fromEntries(
        marketingStatedWords(free.id).map((w) => [w, "x"])) })).toBe(true);
  });
  it("never asks for the owner or the end date as a state", () => {
    for (const k of KINDS) {
      expect(marketingStatedWords(k.id)).not.toContain("owner");
      expect(marketingStatedWords(k.id)).not.toContain("end date");
    }
  });
  const word = Object.keys(states)[0] as string;
  const owner: string = kind.owner;
  const other = owner === "web-developer" ? "copywriter"
    : "web-developer";
  it.each([
    ["an owner that is not the kind's owner", "owner", other, "owner"],
    ["a client that is not a slug", "client", "Test Clinic", "client"],
    ["a client with a capital", "client", "Clinic", "client"],
    ["a client of one character", "client", "a", "client"],
    ["no client", "client", undefined, "client"],
    ["no base when the policy gives one", "basedOn", undefined, "basedOn"],
    ["the wrong base artifact", "basedOn.artifact", "client-brief",
      "basedOn"],
    ["a missing stated word", `states.${word}`, undefined,
      `states.${word}`],
    ["an empty stated word", `states.${word}`, "  ", `states.${word}`],
    ["a word the kind does not state", "states.colour", "red",
      "states.colour"],
    ["an end before the start", "end", "2026-12-31", "end"],
    ["an end equal to the start", "end", "2027-01-01", "end"],
    ["a run over 366 days", "end", "2028-01-03", "end"],
    ["a release after the start", "releasedOn", "2027-01-02", "releasedOn"],
    ["a status that is not a status", "status", "paused", "status"],
    ["a level of 3", "level", 3, "level"],
    ["a kind that is not in the policy", "kind", "made-up", "kind"],
    ["a cap that is not Money", "limits.budgetCap", "5000",
      "limits.budgetCap"],
    ["a daily limit that is not whole", "limits.perDay", 2.5,
      "limits.perDay"],
    ["a released-by with no role", "releasedBy.role", undefined,
      "releasedBy.role"],
  ])("rejects %s, at its path", (_n, p, value, want) => {
    expect(path(p, value)).toBe(want);
  });
  it("rejects an unknown key", () => {
    expect(ok(withPath(good, "extra", true))).toBe(false);
  });
  it("rejects a level below the kind's start, at level", () => {
    const high = pick((k) => k.fromLevel === 2);
    expect(high.fromLevel).toBe(2);
    const v = withPath({ ...good, kind: high.id, owner: high.owner,
      basedOn: high.basedOn ? { artifact: high.basedOn, version: 1 }
        : undefined,
      states: Object.fromEntries(marketingStatedWords(high.id)
        .map((w) => [w, "x"])) }, "level", 1);
    expect(firstIssuePath(MarketingStandingRelease, v)).toBe("level");
  });
  it("allows exactly 366 days", () => {
    expect(ok(withPath(good, "end", "2028-01-02"))).toBe(true);
    expect(ok(withPath(good, "end", "2027-01-02"))).toBe(true);
  });
  it("allows a release on the start day", () => {
    expect(ok(withPath(good, "releasedOn", "2027-01-01"))).toBe(true);
  });
});
