// Each place that reads a piece's documents takes the order's own, of
// the task's own month: never another order's, never last month's.
import { describe, expect, it } from "vitest";
import { marketingFilmVersion }
  from "../../../src/marketing/services/film-watch-record";
import { marketingFinishGate }
  from "../../../src/marketing/services/finish-gate";
import { marketingPictureAsk }
  from "../../../src/marketing/services/finish-picture";
import { marketingPartNow }
  from "../../../src/marketing/services/changes-post";
import { loadPlan }
  from "../../../src/marketing/services/toolhost-make-view";
import { marketingPlanSigned }
  from "../../../src/marketing/services/toolhost-render";
import { marketingAttentionShown }
  from "../../../src/marketing/services/toolhost-review";
import { J1, J2, KEY, P1, P2, put, rigged, rows, S, type R }
  from "./two-orders-kit";

const env = (r: R, jobNumber: string, period: string) => ({
  ports: r.host.ports, run: { client: r.client, agent: "a",
    task: { jobNumber, period }, step: {} } }) as never;
const plan = async (r: R, job: string, period: string,
  state: "signed-off" | "draft") => {
  const { document } = await import("./people-kit");
  const { createCited } = await import("./inputs-kit");
  const d: any = document("production-plan", r.client, { status: state,
    ...(state === "draft" ? {} : { signOff: { by: "creative-director",
      date: "2026-12-05" } }) });
  if (state === "draft") delete d.envelope.signOff;
  const w = await createCited(S(r), r.client, { ...d, key: KEY,
    jobNumber: job, period, body: { ...d.body, piece: { ...d.body.piece,
      kind: "picture", ratios: ["4:5"] } } } as never);
  if (!w.ok) throw new Error(w.message);
};
const gate = (r: R, job: string, period: string) =>
  marketingFinishGate(env(r, job, period), "export-picture", KEY);

describe("the export gate of a second month", () => {
  it("never passes on month 1's signed plan", async () => {
    const r = await rigged();
    await plan(r, J1, P1, "signed-off");
    expect(await gate(r, J1, P1)).toBeNull();
    expect(JSON.stringify(await gate(r, J1, P2))).toMatch(/no production/);
    await plan(r, J1, P2, "draft");
    expect(JSON.stringify(await gate(r, J1, P2))).toMatch(/signed off/);
  });
});

describe("another order's signed plan", () => {
  const two = async () => {
    const r = await rigged();
    await plan(r, J2, P1, "signed-off");
    return r;
  };
  it("opens no export gate", async () => {
    const r = await two();
    expect(await gate(r, J2, P1)).toBeNull();
    expect(await gate(r, J1, P1)).not.toBeNull();
  });
  it("gives no picture's ratios", async () => {
    const r = await two();
    const ask = (job: string, period: string) =>
      marketingPictureAsk(env(r, job, period), KEY);
    expect(await ask(J2, P1)).toMatchObject({ designedRatios: ["4:5"] });
    expect(await ask(J1, P1)).not.toHaveProperty("designedRatios");
    expect(await ask(J2, P2)).not.toHaveProperty("designedRatios");
  });
  it("allows no render", async () => {
    const r = await two();
    expect(await marketingPlanSigned(env(r, J2, P1), KEY)).toBeNull();
    expect(await marketingPlanSigned(env(r, J1, P1), KEY)).not.toBeNull();
  });
});

describe("another order's work", () => {
  it("is no generation plan of this one", async () => {
    const r = await rigged();
    await put(r, "generation-plan", J2, P1);
    const load = async (job: string) => JSON.stringify(await loadPlan(
      env(r, job, P1), { piece: KEY, plan: { version: 1 } } as never));
    expect(await load(J2)).not.toMatch(/no-plan/);
    expect(await load(J1)).toMatch(/no-plan/);
  });

  it("is no film version of this one", async () => {
    const r = await rigged();
    const { document } = await import("./people-kit");
    const { createCited } = await import("./inputs-kit");
    const d: any = document("video-deliverable", r.client, {
      status: "released", signOff: { by: "creative-director",
        date: "2026-12-05" }, clientApproval: { name: "Sam",
        role: "founder", date: "2026-12-05", proof: "signed in" },
      release: { by: "Sam", date: "2026-12-05", level: 1 } });
    const w = await createCited(S(r), r.client,
      { ...d, key: KEY, jobNumber: J2, period: P1 } as never);
    expect(w.ok).toBe(true);
    const of = (job: string) => marketingFilmVersion(S(r), r.client, KEY,
      { jobNumber: job });
    expect(await of(J2)).toBe(d.envelope.version);
    expect(await of(J1)).toBeUndefined();
  });

  it("is no review decision of this one", async () => {
    const r = await rigged();
    const decision = { envelope: { version: 3 }, jobNumber: J2, key: KEY,
      body: {} };
    const rows: Record<string, object[]> = { "media-job": [{ piece: KEY,
      stepId: "render-final-1", state: "succeeded", result: "f.mp4" }],
    document: [{ ...decision, envelope: { ...decision.envelope,
      artifact: "review-decision" } }] };
    const reads = { get: async () => ({ ok: false, code: "not-found" }),
      list: async (_c: string, kind: string) => ({ ok: true, records:
        (rows[kind] ?? []).map((record) => ({ record })) }) } as never;
    const signer = async (job: string) => (await marketingAttentionShown(
      reads, r.client, { type: "calendar-slot", id: KEY } as never,
      { jobNumber: job }))?.signer;
    expect(await signer(J2)).toMatchObject({ reviewDecisionVersion: 3 });
    expect(await signer(J1)).toBeNull();
  });

  it("is not the plan of an order that cannot be told", async () => {
    const r = await rigged();
    await put(r, "design-deliverable", J1, P1);
    await put(r, "design-deliverable", J2, P1);
    await put(r, "generation-plan", undefined, P1);
    const got = await loadPlan(env(r, J1, P1), { piece: KEY,
      plan: { version: 1 } } as never);
    expect(JSON.stringify(got)).toMatch(/no-plan/);
    expect((await rows(r, "order ")).length).toBe(1);
  });

  it("is no part a post goes back to", async () => {
    const r = await rigged();
    await put(r, "design-deliverable", J2, P1);
    const now = (job: string) => marketingPartNow(S(r), r.client,
      ["design-deliverable"], KEY, job);
    expect(await now(J2)).toMatchObject({ version: 1 });
    expect(await now(J1)).toBeUndefined();
  });
});
