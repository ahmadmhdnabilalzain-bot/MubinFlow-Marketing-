// A talk cannot reach the plan while something the business needs to be
// planned is unknown and unsaid (stand-in turns; no model).
import { describe, expect, it } from "vitest";
import {
  marketingBasicsProblems, marketingBasicsTaken,
} from "../../../src/marketing";

const at = "2026-12-24T08:00:00Z";
const st = (text: string, basics?: object) => ({ uploads: [], floor: {},
  turns: [{ from: "client", text, at }],
  ...(basics ? { basics } : {}) }) as never;
const talk = "we want more boat owners. busy october, quiet in summer. "
  + "private owners buy, mostly seats. i have photos. dont know more";
const all = { goal: { said: "more boat owners" },
  season: { said: "quiet in summer" }, buyer: { said: "private owners" },
  sells: { said: "mostly seats" }, shows: { said: "i have photos" } };
const KEYS = Object.keys(all);

describe("what the business needs to be planned", () => {
  it("lets a talk through once all five are held", () => {
    expect(marketingBasicsProblems(st(talk, all))).toEqual([]);
  });
  it.each(KEYS)("stops a talk that does not hold %s", (key) => {
    const { [key]: _, ...rest } = all as Record<string, object>;
    const left = marketingBasicsProblems(st(talk, rest));
    expect(left).toHaveLength(1);
    expect(left[0]).toContain(`\`${key}\``);
  });
  it("takes an unknown only when the client said so", () => {
    const got = marketingBasicsTaken(st(talk, all),
      { season: { said: "dont know", unknown: true } });
    expect(got.problems).toEqual([]);
    expect(got.basics?.season?.unknown).toBe(true);
    expect(got.basics?.goal).toEqual(all.goal);
  });
  it("refuses words the client never typed", () => {
    const got = marketingBasicsTaken(st(talk),
      { goal: { said: "double our revenue" } });
    expect(got.problems.join(" ")).toContain("goal");
    expect(got.basics).toBeUndefined();
  });
  it("refuses an unknown with nothing said", () => {
    expect(marketingBasicsTaken(st(talk), { goal: { unknown: true } })
      .problems).toHaveLength(1);
  });
});
