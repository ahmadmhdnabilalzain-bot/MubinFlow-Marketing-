// Nothing goes to the client before the decision's talk is confirmed
// (LEDGER 4er): the message waits, a confirmed decision sends it once,
// and a ruling to hold withdraws it.
import { marketingTalkHold } from "@payroll/marketing/marketing";
import { queuedMessages } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { decideMatters, type DecideDeps } from "../src/team-decide";
import { AR, EN, rig, say, yes } from "./team-kit";
import { ALL_POINTS }
  from "../../../tools/lib/points-testkit.mjs";

const RAISER = "operations-manager";
const TELL = say("tell-client", { en: EN, ar: AR });
const HOLD = say("hold");
const NO = JSON.stringify({ settled: false, words: "not good enough",
  points: ALL_POINTS });

/** The decider answers `first`; the manager rules `ruling`; the raiser
 * refuses until it is ruled on, then says it has the ruling. */
async function ruled(first: string, ruling: string) {
  const r = await rig({}, "launch-stuck", RAISER);
  const d: DecideDeps = { ...r.d, seat: async () => async (a) => {
    if (a.system.includes("the ruling stands")) return { text: yes };
    if (a.seat === "account-manager") return { text: first };
    if (a.seat === "managing-director") {
      return { text: ruling.replace("{", '{"stands":false,') };
    }
    return { text: NO };
  } };
  await decideMatters(d);
  await decideMatters(d);
  expect(await marketingTalkHold(r.store, "cafe")).toBeNull();
  return sent(r);
}
const sent = async (r: Awaited<ReturnType<typeof rig>>) =>
  (await queuedMessages(r.records, "cafe")).map((m) => m.en);
const confirms = () => rig({ "account-manager": TELL, [RAISER]: yes },
  "launch-stuck", RAISER);

describe("the client is told only once the talk is confirmed", () => {
  it("sends nothing while the seat has not confirmed", async () => {
    const r = await rig({ "account-manager": TELL }, "launch-stuck", RAISER);
    await decideMatters(r.d);
    expect(await sent(r)).toEqual([]);
  });
  it("sends it once on a yes", async () => {
    const r = await confirms();
    await decideMatters(r.d);
    await decideMatters(r.d);
    expect(await sent(r)).toEqual([EN]);
  });
  it("withdraws it when the manager rules hold", async () => {
    expect(await ruled(TELL, HOLD)).toEqual([]);
  });
  it("sends it when the manager rules tell-client over a hold",
    async () => {
      expect(await ruled(HOLD, TELL)).toEqual([EN]);
    });
});

describe("a run lost on the way", () => {
  /** The next write of `kind` fails, once. */
  const lose = (r: Awaited<ReturnType<typeof rig>>, kind: string,
    nth = 1) => {
    const put = r.records.put.bind(r.records);
    let seen = 0;
    r.records.put = async (k, key, v) => {
      if (k === kind && (seen += 1) === nth) {
        throw new Error("lost");
      }
      await put(k, key, v);
    };
  };
  for (const kind of ["senior-queue-work", "team-told-client"]) {
    it(`sends it once after ${kind} is not written`, async () => {
      const r = await confirms();
      lose(r, kind);
      await decideMatters(r.d).catch(() => undefined);
      await decideMatters(r.d);
      await decideMatters(r.d);
      expect(await sent(r)).toEqual([EN]);
    });
  }
  it("sends it once when the send is not marked", async () => {
    const r = await confirms();
    lose(r, "team-told-client", 2);
    await decideMatters(r.d);
    await decideMatters(r.d);
    expect(await sent(r)).toEqual([EN]);
  });
  it("opens the talk on a later run when it could not", async () => {
    const r = await confirms();
    const tx = r.store.transaction.bind(r.store);
    r.store.transaction = async () => {
      r.store.transaction = tx;
      throw new Error("lost");
    };
    await decideMatters(r.d);
    expect(await sent(r)).toEqual([]);
    await decideMatters(r.d);
    expect(await sent(r)).toEqual([EN]);
    expect(r.asked.filter((a) => a === "account-manager")).toHaveLength(1);
  });
});
