// A point's talk is one document's: two orders of one client with the
// same artifact and point id never meet.
import { marketingTalkAnswer } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { marketingPointTalks } from "../../../src/marketing/services/talks-b";
import { marketingFindDoc } from
  "../../../src/marketing/services/toolhost-moves";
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

// reader: one document, one name, whatever run speaks
const bare = { client: CLIENT, period: PERIOD, body: {},
  envelope: { artifact: ART, version: 1, author: "marketing-strategist",
    ledger: [] as object[] } };
const on = (r: M2aRig, job: string | undefined, m: object,
  before: object[], after: object[]) =>
  marketingPointTalks(env(r, job as string) as never, m as never, [])(
    r.ports.store, { ...bare, envelope: { ...bare.envelope,
      ledger: before } } as never,
    { ...bare.envelope, ledger: after, reviews: [] } as never);

describe("reader: the verdict finds the talk", () => {
  it.each([["C-0001-J001", undefined], [undefined, "C-0001-J001"]])(
    "raised in a run with job %s, verdict in %s", async (first, second) => {
      const r = await m2aRig();
      await on(r, first, { kind: "review", by: BY }, [], [point]);
      const t = (await talks(r))[0]!;
      const got = await r.ports.store.get(CLIENT, "consult", t.id);
      if (!got.ok) throw new Error(got.message);
      const a = marketingTalkAnswer(t, "marketing-strategist", "Done.",
        "2026-12-06T09:00:00.000Z");
      if (!a.ok) throw new Error(a.why);
      await r.ports.store.replace(CLIENT, "consult", a.talk, got.version);
      await on(r, second, { kind: "review", by: BY, closes: [{ point:
        "p-1", how: "fixed", words: "Good now." }] }, [point],
      [{ ...point, state: "fixed" }]);
      expect((await talks(r)).map((x) => x.state)).toEqual(["confirmed"]);
    });
  it("is never ok where it finds no talk, and says so", async () => {
    const r = await m2aRig();
    const bad = await on(r, undefined, { kind: "review", by: BY, closes: [{
      point: "p-1", how: "fixed", words: "Good now." }] }, [point],
    [{ ...point, state: "fixed" }]);
    expect(bad).toMatchObject({ ok: false, code: "no-talk" });
    expect((bad as { message: string }).message).toContain("p-1");
  });
});

describe("reader: a run with a job", () => {
  it("never takes another job's document", async () => {
    const held = [{ record: { jobNumber: "C-0001-J001", period: PERIOD,
      envelope: { artifact: ART, version: 1 } } }];
    const got = await marketingFindDoc({ list: async () =>
      ({ ok: true, records: held }) } as never, CLIENT,
    { artifact: ART, version: 1 }, { artifact: ART, period: PERIOD,
      jobNumber: "C-0001-J002" });
    expect(got).toBeNull();
  });
});
