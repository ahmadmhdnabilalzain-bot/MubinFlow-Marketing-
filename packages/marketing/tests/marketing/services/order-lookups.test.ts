// Each lookup that reads by name takes the record of its own order, with
// two orders holding one of that name.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { marketingEnsureTask }
  from "../../../src/marketing/services/orchestrator-tasks";
import {
  marketingDocAsked, marketingOpenItems, marketingWithTheirs,
} from "../../../src/marketing/services/task-returned";
import { marketingHeldBack }
  from "../../../src/marketing/services/held-again";
import { marketingDeclaredOf }
  from "../../../src/marketing/services/orchestrator-steps";
import { budgetOk }
  from "../../../src/marketing/services/orchestrator-run";
import { marketingUnmadeTold }
  from "../../../src/marketing/services/sent-back-unmade";
import { marketingUnchanged }
  from "../../../src/marketing/services/changes-unchanged";
import { marketingSentBackSettled }
  from "../../../src/marketing/services/sent-back-settled";
import { marketingConsentLift }
  from "../../../src/marketing/services/consent-lift";
import { marketingHandOverMoved }
  from "../../../src/marketing/services/talks-a";
import { marketingTaskId }
  from "../../../src/marketing/services/orchestrator-todo";
import { marketingFinishAct }
  from "../../../src/marketing/services/toolhost-finish";
import { CLIENT, doc, fakeStore, J1, J2, P } from "./fake-kit";

const told: string[] = [];
const pieces: (string | undefined)[] = [];
vi.mock("../../../src/marketing/services/consent-row", async (load) => ({
  ...await load<object>(),
  marketingClientRow: async (_s: unknown, _c: string, subject: string) => {
    told.push(subject);
    return true;
  } }));
vi.mock("../../../src/marketing/services/order-of", async (load) => ({
  ...await load<object>(),
  marketingOrderSaid: async () => undefined,
  marketingAskOrder: async (_s: unknown, _c: string, subject: string) => {
    told.push(subject);
    return true;
  } }));
vi.mock("../../../src/marketing/services/piece-id", async (load) => ({
  ...await load<object>(),
  marketingPieceIdFor: async (_s: unknown, _c: string, _k: string,
    _a: string, work: { jobNumber?: string }) => {
    pieces.push(work.jobNumber);
    return "piece-1";
  } }));
beforeEach(() => { told.length = 0; pieces.length = 0; });

const KEY = "rim-202702-001";
const STEP: any = { kind: "submit", artifact: "copy-deliverable",
  version: 1, key: KEY, period: P, by: "copywriter" };
const view = (docs: any[]): any => ({ client: CLIENT, period: P, docs,
  have: [] });
const both = [doc(J2, 1, "draft"), doc(J1, 1, "changes-requested")];
const words = (job: string) => ({ id: `ch-${job}`, client: CLIENT,
  at: `2027-02-0${job === J1 ? 1 : 2}T00:00:00Z`, wordsData: `of ${job}`,
  about: { type: "piece", post: `post-${job}`, returned: [
    { artifact: "copy-deliverable", version: 1, key: KEY },
    { artifact: "design-deliverable", version: 1, key: KEY }] } });
const POSTS = [{ id: `post-${J1}`, jobNumber: J1 },
  { id: `post-${J2}`, jobNumber: J2 }];

describe("a task's own document", () => {
  it("is the one sent back where two have its name", () => {
    expect(marketingOpenItems(STEP, view(both))).toEqual([`open of ${J1}`]);
  });

  it("is none, with a row, where that cannot be told", async () => {
    const v = view([doc(J2, 1, "draft"), doc(J1, 1, "draft")]);
    expect(marketingOpenItems(STEP, v)).toEqual([]);
    expect(await marketingDocAsked(fakeStore({}), CLIENT, STEP, v, "t"))
      .toBe(true);
    expect(told).toEqual([`order document copy-deliverable ${KEY}`]);
  });

  it("gets the client's words of its own order only", async () => {
    const store = fakeStore({ "client-change": [words(J1), words(J2)],
      post: POSTS });
    const back = await marketingWithTheirs(store, CLIENT, STEP,
      { status: "changes-requested", by: [], notes: [] }, J1);
    expect(back).toMatchObject({ theirs: `of ${J1}` });
  });

  it("is declared by its own order's plan", () => {
    const plan = (job: string, version: number, says: string) => ({
      jobNumber: job, key: KEY, body: { piece: { declares: [says] } },
      envelope: { artifact: "production-plan", version,
        status: "signed-off" } });
    const v: any = { ...view([plan(J1, 1, "piece-needs-compositing"),
      plan(J2, 2, "piece-is-generated")]),
    jobs: [{ number: J1 }, { number: J2 }] };
    expect(marketingDeclaredOf(v, KEY, J1))
      .toEqual(["piece-needs-compositing"]);
  });

  it("has the piece of its step's order", async () => {
    const ports: any = { store: fakeStore({}) };
    await budgetOk(ports, {} as never, CLIENT, { ...STEP, order: J2 },
      view([]));
    expect(pieces).toEqual([J2]);
  });
});

// J1's part went on to version 2; J2's still stands returned
const moved = () => ({ "client-change": [words(J1)], post: POSTS,
  document: [doc(J1, 2, "signed-off"), doc(J1), doc(J2)] });

describe("a part the client sent back", () => {
  const task: any = { client: CLIENT, artifact: "copy-deliverable",
    version: 1, key: KEY, period: P, jobNumber: J1, step: "submit",
    by: "copywriter", agent: "copywriter", builtFrom: [], state: "done",
    createdAt: "t" };

  it("is held only for its own order", async () => {
    const id = marketingTaskId(CLIENT, { ...STEP, job: J1 });
    const store = fakeStore({ task: [{ ...task, id }],
      document: [doc(J2)] });
    expect(await marketingHeldBack(store, CLIENT, `held ${id}`))
      .toBe(false);
    await marketingEnsureTask(store, CLIENT, { ...STEP, job: J1 },
      view([]), "t", 0);
    expect(told.filter((s) => s.startsWith("held "))).toEqual([]);
  });

  it("is not told unmade for another order's standing part", async () => {
    await marketingUnmadeTold(fakeStore(moved()), CLIENT, [], "t");
    expect(told).toEqual([]);
  });

  it("lifts its row though another order's part is back", async () => {
    const store = fakeStore({ ...moved(), alarm: [{ id: "a1",
      kind: "talk-held", subject: `unmade ch-${J1} copy-deliverable`,
      client: CLIENT }] });
    await marketingConsentLift(store, CLIENT, "2027-02-02T00:00:00Z");
    expect(store.replaced.map((x: any) => x.shelf)).toContain("alarm");
  });

  it("is restored on its own order when the maker changes nothing",
    async () => {
      const store = fakeStore({ "client-change": [words(J1)], post: POSTS,
        document: [doc(J2), doc(J1)] });
      await marketingUnchanged(store, { client: CLIENT, version: 1,
        artifact: "copy-deliverable", key: KEY, reason: "r", at: "t" });
      expect(store.replaced.filter((x: any) => x.shelf === "document")
        .map((x: any) => x.record.jobNumber)).toEqual([J1]);
    });

  it("is not given back where the order cannot be told", async () => {
    const change = { id: "ch-d", client: CLIENT, wordsData: "w", at: "t",
      about: { type: "document", artifact: "copy-deliverable", version: 1,
        key: KEY, period: P, was: { status: "signed-off" } } };
    const store = fakeStore({ "client-change": [change],
      document: [doc(J2), doc(J1)] });
    expect(await marketingSentBackSettled(store, CLIENT,
      "sent-back ch-d copy-deliverable", { by: "x", at: "t" } as never))
      .toBe(false);
    expect(store.replaced).toEqual([]);
    expect(told.length).toBe(1);
  });
});

it("a hand-over does not move to another order's version", async () => {
  const task: any = { id: "t1", client: CLIENT, artifact: "social-report",
    agent: "marketing-analyst", jobNumber: J1, period: P,
    builtFrom: [{ artifact: "copy-deliverable", version: 1 }] };
  const store = fakeStore({ task: [task], document: [
    doc(J1, 1, "signed-off"), doc(J2, 2, "signed-off")] });
  expect(await marketingHandOverMoved(store, task)).toBeNull();
});

it("a finishing act with an empty payload is refused", async () => {
  await expect(marketingFinishAct({} as never, {} as never)).rejects
    .toThrow("names no run, job or input");
});
