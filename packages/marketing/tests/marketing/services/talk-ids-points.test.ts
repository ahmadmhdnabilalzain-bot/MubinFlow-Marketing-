// A point's talk is one document's: two orders of one client with the
// same artifact and point id never meet.
import { marketingTalkAnswer } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { marketingPointTalks } from "../../../src/marketing/services/talks-b";
import { CLIENT, PERIOD, m2aRig, type M2aRig } from "./m2a-kit";

const ART = "marketing-strategy";
const BY = "creative-director";
const point = { id: "p-1", by: BY, state: "open", version: 1,
  text: "Fix the claim.", rule: "r", kind: "blocking", ground: "fact" };
const doc = (jobNumber: string, ledger: object[] = []) => ({
  client: CLIENT, jobNumber, period: PERIOD, body: {},
  envelope: { artifact: ART, version: 1, author: "marketing-strategist",
    ledger } });
const env = (r: M2aRig, jobNumber: string) => ({ ports: r.ports,
  run: { client: CLIENT, agent: BY, task: { id: "t", period: PERIOD,
    jobNumber } } });

const move = async (r: M2aRig, job: string, m: object, before: object[],
  after: object[]) => marketingPointTalks(env(r, job) as never,
  m as never, [])(r.ports.store, doc(job, before) as never,
  { ...doc(job, after).envelope, reviews: [] } as never);
const raise = (r: M2aRig, job: string) => move(r, job,
  { kind: "review", by: BY }, [], [point]);
const talks = async (r: M2aRig) => {
  const l = await r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "review-point");
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record);
};

describe("a point's talk is one order's", () => {
  it("is raised for each order, and closed by its own verdict only",
    async () => {
      const r = await m2aRig();
      expect(await raise(r, "C-0001-J001")).toBeNull();
      expect(await raise(r, "C-0001-J002")).toBeNull();
      const two = await talks(r);
      expect(two.map((t) => t.jobNumber).sort())
        .toEqual(["C-0001-J001", "C-0001-J002"]);
      // the maker answers the first order's point only
      const first = two.find((t) => t.jobNumber === "C-0001-J001")!;
      const got = await r.ports.store.get(CLIENT, "consult", first.id);
      if (!got.ok) throw new Error(got.message);
      const m = marketingTalkAnswer(first, "marketing-strategist", "Done.",
        "2026-12-06T09:00:00.000Z");
      if (!m.ok) throw new Error(m.why);
      const w = await r.ports.store.replace(CLIENT, "consult", m.talk,
        got.version);
      expect(w.ok, w.ok ? "" : w.message).toBe(true);
      expect(await move(r, "C-0001-J002", { kind: "review", by: BY,
        closes: [{ point: "p-1", how: "fixed", words: "Good now." }] },
      [point], [{ ...point, state: "fixed" }])).toBeNull();
      expect((await talks(r)).find((t) => t.id === first.id)!.state)
        .toBe("answered");
    });
});
