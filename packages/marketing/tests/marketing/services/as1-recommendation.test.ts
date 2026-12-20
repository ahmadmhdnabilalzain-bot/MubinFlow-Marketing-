import { describe, expect, it } from "vitest";
import {
  MARKETING_LIFECYCLE,
  MARKETING_ASSESSMENT_MAKERS as MAKERS,
  MARKETING_ARTIFACTS, MARKETING_SERVICES,
} from "@payroll/contract";
import {
  marketingAssessmentSold,
} from "../../../src/marketing/services/orchestrator-order";
import {
  CLIENT, PERIOD, askAsClient, m2aRig, stateOf, type M2aRig,
} from "./m2a-kit";

const SIGNER: Record<string, string> = { social: "account-manager",
  copy: "creative-director", design: "creative-director",
  arabic: "creative-director", search: "performance-lead",
  paid: "performance-lead", conversion: "performance-lead",
  lifecycle: "performance-lead", website: "operations-manager" };
const kinds = Object.keys(MAKERS);
// The rig sells social and paid, and search once the product offers it
// (the launch switch): only those assessments are made.
const SEARCH = MARKETING_SERVICES.some((x) =>
  x.id === "search-optimisation" && x.available);
const SOLD = ["organic-social", "paid",
  ...(SEARCH ? ["search-optimisation"] : [])] as never[];
const made = kinds.filter((k) =>
  marketingAssessmentSold(`assessment-${k}`, SOLD));

async function docs(r: M2aRig) {
  const l = await r.ports.store.list(CLIENT, "document");
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record.envelope as any);
}

/** Walks until nothing more runs, never approving as the client. */
async function walkToTheClient(r: M2aRig) {
  await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
  const orch = r.make({ parallel: 12 });
  const ran: { artifact: string; step: string; batch?: number }[] = [];
  let last;
  for (let i = 0; i < 40; i += 1) {
    last = await orch.runClient({ client: CLIENT, period: PERIOD });
    if (!last.ok) throw new Error(last.message);
    ran.push(...last.walk.ran);
    if (last.walk.ran.length === 0) break;
  }
  return { ran, last };
}

describe("the agency recommends: the scripted walk of a made-up client",
  () => {
    it("runs the sold assessments side by side, then the recommendation",
      async () => {
        const r = await m2aRig();
        const { ran, last } = await walkToTheClient(r);
    const starts = ran.filter((x) => x.step === "start"
          && x.artifact.startsWith("assessment-"));
        expect(starts.map((x) => x.artifact).sort())
          .toEqual(made.map((k) => `assessment-${k}`).sort());
        expect(new Set(starts.map((x) => x.batch)).size).toBe(1);
        const all = await docs(r);
        // No assessment is made of a service the client has not bought.
        for (const k of kinds.filter((x) => !made.includes(x))) {
          expect(all.some((e) => e.artifact === `assessment-${k}`))
            .toBe(false);
        }
        for (const k of made) {
          const d = all.find((e) => e.artifact === `assessment-${k}`);
          expect(d.status).toBe("signed-off");
          expect(d.author).toBe((MAKERS as any)[k]);
          expect(d.signOff.by).toBe(SIGNER[k]);
        }
        const rec = all.find((e) => e.artifact === "agency-recommendation");
        expect(rec.status).toBe("signed-off");
        expect(rec.signOff.by).toBe("managing-director");
        const want = MARKETING_ARTIFACTS.find((a) =>
          a.id === "agency-recommendation")!.reviewers;
        expect(rec.reviews.map((x: any) => x.by).sort())
          .toEqual([...want].sort());
        expect(rec.reviews.every((x: any) => x.note)).toBe(true);
        const asks = last?.ok ? last.walk.waiting.filter((s) =>
          s.artifact === "agency-recommendation") : [];
        expect(asks.map((s) => s.kind)).toEqual(["client-approve"]);
      }, 240_000);

    it("starts the recommendation only after every sold one is signed",
      async () => {
        const r = await m2aRig();
        const { ran } = await walkToTheClient(r);
        const at = (f: (x: typeof ran[number]) => boolean) =>
          ran.findIndex(f);
        const recStart = at((x) => x.artifact === "agency-recommendation");
        for (const k of made) {
          const signed = at((x) => x.artifact === `assessment-${k}`
            && x.step === "sign-off");
          expect(signed).toBeGreaterThanOrEqual(0);
          expect(signed).toBeLessThan(recStart);
        }
        expect((await stateOf(r)).some((s) =>
          s.startsWith("agency-recommendation@1 signed-off"))).toBe(true);
      }, 240_000);
  });

describe("an assessment waits on the signed brief alone", () => {
  it.each(kinds)("%s: no strategy, no Arabic sheet, no dossier", (k) => {
    const row = (MARKETING_LIFECYCLE as any)[`assessment-${k}`];
    expect(row.needs).toEqual([{ artifact: "client-brief",
      status: "signed-off" }]);
    expect(row.needsWhen ?? []).toEqual([]);
  });
});
