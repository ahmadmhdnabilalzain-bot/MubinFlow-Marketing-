import { describe, expect, it } from "vitest";
import { marketingFlagId } from "@payroll/contract";
import { marketingSwitches } from "../../../src/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import { marketingFileVisualVerdict } from "../../../src/marketing";
import { evidenceOf, visualVerdictOf } from "../floor-kit";
import { CLIENT, PERIOD, docOf } from "./m2a-kit";
import {
  PICTURE_KEY, VIDEO_KEY, onlyPieces, planned, w1Rig, type W1Rig,
} from "./w1-kit";

const OWNER = { userId: "u-owner-7", name: "Noor Owner",
  role: "client-owner" };
const U1 = "5b0f6b6e-6f2d-4c6e-8f0d-2b0c9a4d1e11";

async function walkAll(r: W1Rig) {
  const order = (s: readonly MarketingStep[]) => onlyPieces(s);
  let last: any;
  for (let i = 0; i < 6; i += 1) {
    const w: any = await r.make({ order }).runClient({ client: CLIENT,
      period: PERIOD });
    if (!w.ok) throw new Error(w.message);
    last = w.walk;
    if (w.walk.ran.length === 0) break;
  }
  return last;
}
const session = (r: W1Rig) => (r.host.test.identity.signIn(OWNER,
  CLIENT) as any).session as string;
async function choose(r: W1Rig) {
  const sw = marketingSwitches(r.ports as any);
  const a: any = await sw.chooseExpert({ session: session(r),
    client: CLIENT, end: "2026-12-31" });
  expect(a.ok).toBe(true);
  return sw;
}
async function arabicOff(r: W1Rig, sw: any) {
  const a = await sw.setArabicCheck({ session: session(r), client: CLIENT,
    arabicCheck: false });
  expect(a.ok).toBe(true);
}
const status = async (r: W1Rig, artifact: string) =>
  (await docOf(r, artifact, 1))?.record.envelope;
const rows = async (r: W1Rig, col: string) =>
  ((await r.ports.store.list(CLIENT, col as any)) as any).records
    .map((x: any) => x.record);
const waits = (w: any) => w.waiting.map((s: MarketingStep) =>
  `${s.kind} ${s.artifact}`);

describe("the expert decides, on the orchestrator's walk", () => {
  it("without the choice the piece stops for the client", async () => {
    const r = await w1Rig();
    await planned(r);
    const w = await walkAll(r);
    expect(waits(w)).toContain("client-approve design-deliverable");
    expect((await status(r, "design-deliverable"))?.clientApproval)
      .toBeUndefined();
    expect(await rows(r, "expert-use")).toHaveLength(0);
  }, 90_000);

  it("a piece with Arabic waits while the client's Arabic check is on",
    async () => {
      const r = await w1Rig();
      await planned(r);
      await choose(r);
      const w = await walkAll(r);
      expect(waits(w)).toContain("client-approve design-deliverable");
      expect(w.held.some((h: any) => h.why.includes("Arabic first")))
        .toBe(true);
    }, 90_000);

  it("with the choice one piece goes through with no stop", async () => {
    const r = await w1Rig();
    await planned(r);
    await arabicOff(r, await choose(r));
    // LEDGER 4nt: the piece passed the floor beside the whole list.
    (r.ports as any).visualEvidence = evidenceOf("post");
    const filed = await marketingFileVisualVerdict({ store: r.ports.store,
      now: () => "2026-12-17T09:00:00.000Z",
      evidence: evidenceOf("post") }, visualVerdictOf({ client: CLIENT,
      kind: "post", subject: PICTURE_KEY, version: "1", ours: 9,
      evidence: evidenceOf("post") }));
    expect(filed.ok).toBe(true);
    const w = await walkAll(r);
    const env = await status(r, "design-deliverable");
    expect(env?.status).toBe("released");
    expect(env?.clientApproval?.proof).toContain("expert-decides");
    expect(waits(w)).not.toContain("client-approve design-deliverable");
    const use = (await rows(r, "expert-use"))
      .find((u: any) => u.ref.artifact === "design-deliverable");
    expect(use.restsOn.name).toBe("Noor Owner");
    expect(use.chain.map((s: any) => s.role)).toContain("signer");
    expect(use.why.length).toBeGreaterThan(0);
    const audit: any = await r.ports.audit.list(CLIENT);
    expect(audit.entries.some((e: any) => e.kind === "move"
      && e.refersTo.includes(use.id))).toBe(true);
  }, 90_000);

  it("a piece the viewer could not answer for still stops", async () => {
    const r = await w1Rig();
    await planned(r);
    await arabicOff(r, await choose(r));
    const w = await walkAll(r);
    expect(waits(w)).toContain("client-approve video-deliverable");
    expect((await status(r, "video-deliverable"))?.clientApproval)
      .toBeUndefined();
    expect(w.held.some((h: any) => h.artifact === "video-deliverable"
      && h.why.includes("viewer-holds"))).toBe(true);
    expect(VIDEO_KEY).toBeDefined();
  }, 90_000);

  it("a problem found on any question stops the choice, deaf or not",
    async () => {
      const r = await w1Rig({ on: { question: "motion",
        problemFound: true } });
      await planned(r);
      await arabicOff(r, await choose(r));
      const w = await walkAll(r);
      expect((await status(r, "video-deliverable"))?.clientApproval)
        .toBeUndefined();
      expect(w.held.some((h: any) => h.artifact === "video-deliverable"
        && h.why.includes("viewer-holds"))).toBe(true);
    }, 90_000);

  it("a design the viewer faulted is not approved by the choice",
    async () => {
      const r = await w1Rig({ deaf: true }, {}, true,
        "the viewer found a problem: first-frame-stops-a-scroll");
      await planned(r);
      await arabicOff(r, await choose(r));
      const w = await walkAll(r);
      expect(waits(w)).toContain("client-approve design-deliverable");
      expect((await status(r, "design-deliverable"))?.clientApproval)
        .toBeUndefined();
      expect(w.held.some((h: any) => h.artifact === "design-deliverable"
        && h.why.includes("viewer-holds"))).toBe(true);
    }, 90_000);

  it("a piece over the stated budget still stops", async () => {
    const r = await w1Rig();
    await planned(r);
    await arabicOff(r, await choose(r));
    const b: any = await r.ports.store.get(CLIENT, "period-budget", PERIOD);
    const w0 = await r.ports.store.create(CLIENT, "piece-reservation", {
      piece: U1, client: CLIENT, period: PERIOD, planApproval: U1,
      estimate: 1000, actualCost: 1000, reservedAt: "2026-12-06T09:00:00Z",
      reservedPrice: `${Number(b.record.budgets.contentCreating) + 1}.00` });
    expect(w0.ok).toBe(true);
    const w = await walkAll(r);
    expect(waits(w)).toContain("client-approve design-deliverable");
    expect(w.held.some((h: any) => h.why.includes("over-budget")))
      .toBe(true);
  }, 90_000);

  it("a flag raised since the choice still stops", async () => {
    const r = await w1Rig();
    await planned(r);
    await arabicOff(r, await choose(r));
    const subject = { type: "incoming" as const, id: U1 };
    const never = "promise-a-result";
    await r.ports.store.create(CLIENT, "flag", { id: marketingFlagId(
      CLIENT, subject, never), client: CLIENT, subject, never,
    raisedAt: "2099-01-01T00:00:00Z", route: "rule", evidence: ["seen"] });
    const w = await walkAll(r);
    expect(waits(w)).toContain("client-approve design-deliverable");
    expect(w.held.some((h: any) => h.why.includes("flagged"))).toBe(true);
  }, 90_000);

  it("an ended choice covers nothing", async () => {
    const r = await w1Rig();
    await planned(r);
    const sw = await choose(r);
    await sw.endExpert({ session: session(r), client: CLIENT });
    const w = await walkAll(r);
    expect(waits(w)).toContain("client-approve design-deliverable");
    expect(PICTURE_KEY).toBeDefined();
  }, 90_000);
});
