// Every act of a team decision waits for the confirmation of the seat
// whose matter it is, as telling the client does, and none is done twice
// by a run lost on the way.
import { marketingTalkHold } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { decideMatters, type DecideDeps } from "../src/team-decide";
import { rig, say, yes } from "./team-kit";
import { ALL_POINTS }
  from "../../../tools/lib/points-testkit.mjs";

const RAISER = "operations-manager";
const NO = JSON.stringify({ settled: false, words: "not yet",
  points: ALL_POINTS });
const ACTS = [["retry", say("retry")],
  ["owner", say("owner", { about: "money" })]] as const;
const done = (r: Awaited<ReturnType<typeof rig>>) =>
  r.retried.length + r.owner.length;

/** The raiser says no until the manager rules; the manager's ruling is
 * `ruling`, and the decider's later answers are `later`. */
async function ruled(first: string, ruling: string, later = first) {
  const r = await rig({}, "launch-stuck", RAISER);
  let decided = false;
  const d: DecideDeps = { ...r.d, seat: async () => async (a) => {
    if (a.system.includes("the ruling stands")) return { text: yes };
    if (a.seat === "account-manager") {
      const text = decided ? later : first;
      decided = true;
      return { text };
    }
    return { text: a.seat === RAISER ? NO : ruling };
  } };
  for (let turn = 0; turn < 3; turn += 1) await decideMatters(d);
  expect(await marketingTalkHold(r.store, "cafe")).toBeNull();
  return r;
}

describe.each(ACTS)("the act %s", (_name, decision) => {
  it("is not done while the seat has not confirmed", async () => {
    const r = await rig({ "account-manager": decision }, "launch-stuck",
      RAISER);
    await decideMatters(r.d);
    await decideMatters(r.d);
    expect(done(r)).toBe(0);
  });
  it("is done once on a yes", async () => {
    const r = await rig({ "account-manager": decision, [RAISER]: yes },
      "launch-stuck", RAISER);
    await decideMatters(r.d);
    await decideMatters(r.d);
    expect(done(r)).toBe(1);
  });
  it("is never done where the manager rules hold instead", async () => {
    const r = await ruled(decision, say("hold", { stands: false }),
      say("hold"));
    expect(done(r)).toBe(0);
  });
  it("is done where the manager rules the decision stands", async () => {
    // the decider repeats itself in the rounds, then the manager upholds
    const r = await ruled(decision, say("hold", { stands: true }));
    expect(done(r)).toBe(1);
  });
});

describe("a retry that waits", () => {
  it("releases the launch once though the mark is lost", async () => {
    const r = await rig({ "account-manager": say("retry"), [RAISER]: yes },
      "launch-stuck", RAISER);
    // as launch-held.ts askRetry: a launch no longer held is left alone
    let held = true, released = 0;
    const retry = () => {
      if (!held) return false;
      held = false;
      released += 1;
      return true;
    };
    const put = r.records.put.bind(r.records);
    let writes = 0;
    r.records.put = async (k, key, v) => {
      if (k === "team-told-client" && (writes += 1) === 2) {
        throw new Error("lost");
      }
      await put(k, key, v);
    };
    await decideMatters({ ...r.d, retry });
    await decideMatters({ ...r.d, retry });
    expect(released).toBe(1);
  });
});
