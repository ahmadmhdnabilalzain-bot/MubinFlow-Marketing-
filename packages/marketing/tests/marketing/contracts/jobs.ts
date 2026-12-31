import { KIT_ORDER, underYes } from "../services/yes-kit";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerPoint, marketingClientFolder, marketingClosePoint,
  marketingCloseStep, marketingFileCost, marketingFileReview,
  marketingFileOrderFile, marketingFileTest, marketingFolderTree,
  marketingJobFolder,
  marketingLogEvent, marketingOpenJob, marketingRaisePoint,
  marketingSaveVersion, marketingStartJobStep,
  type MarketingJobEnv, type MarketingStore,
} from "../../../src/marketing";
import { fx, uid } from "../kit";
import { fileCited } from "../services/inputs-kit";

const OP = "operator-own", C = "rimal-cafe", D = "sample-cafe";
const by = { kind: "agent", id: "project-manager" } as const;

/** A client with a folder and a clock that moves one second a call. */
async function world(store: MarketingStore, strict = true) {
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 16, 9, 0, t++))
    .toISOString();
  const env: MarketingJobEnv = { store, now };
  const make = async (client: string, n: number) => {
    const reg = await store.create(OP, "client-number", { client: OP, n,
      owner: client, at: now() });
    const file = await store.create(client, "client-file", { client,
      number: `C-${String(n).padStart(4, "0")}`, strict, createdAt: now() });
    expect([reg.ok, file.ok]).toEqual([true, true]);
  };
  await make(C, 42);
  return { env, make, now };
}

const task = (client: string, n: number, jobNumber?: string) =>
  fx("task", client, { id: uid(n), ...(jobNumber ? { jobNumber } : {}) });

/** The folders and jobs of a client, on any Store. */
export function jobsContract(make: () => Promise<MarketingStore>) {
  describe("job folders contract", () => {
    it("gives numbers in order, never twice, and keeps them", async () => {
      const store = await make();
      const w = await world(store);
      const a = await marketingOpenJob(w.env, { client: C, kind: "website",
        title: "Website for the cafe", by });
      const b = await marketingOpenJob(w.env, { client: C, kind: "social-media",
        title: "Social media month", by });
      expect([a, b].map((x) => x.ok && x.job.number))
        .toEqual(["C-0042-J001", "C-0042-J002"]);
      expect(await store.remove(C, "job", "C-0042-J001", 1))
        .toMatchObject({ ok: false, code: "create-only" });
      expect(await store.create(C, "job", (a as any).job))
        .toMatchObject({ ok: false, code: "exists" });
      await w.make(D, 43);
      const d = await marketingOpenJob(w.env, { client: D, kind: "logo",
        title: "Logo", by });
      expect(d.ok && d.job.number).toBe("C-0043-J001");
      expect(await store.create(OP, "client-number", { client: OP, n: 42,
        owner: D, at: w.now() })).toMatchObject({ ok: false,
        code: "exists" });
    });
    it("refuses a job for a client with no folder", async () => {
      const store = await make();
      const w = await world(store);
      expect(await marketingOpenJob(w.env, { client: "no-folder-cafe",
        kind: "logo", title: "Logo", by }))
        .toMatchObject({ ok: false, code: "no-folder" });
    });
    it("refuses a new record with no job, or a job not held", async () => {
      const store = await make();
      const w = await world(store);
      const j = await marketingOpenJob(w.env, { client: C, kind: "website",
        title: "Website", by });
      const n = j.ok ? j.job.number : "";
      expect(await store.create(C, "task", task(C, 1)))
        .toMatchObject({ ok: false, code: "invalid-record" });
      expect(await store.create(C, "task", task(C, 2, "C-0042-J009")))
        .toMatchObject({ ok: false, code: "invalid-record" });
      expect((await store.create(C, "task", task(C, 3, n))).ok).toBe(true);
    });
    it("lets a client from before folders write with no job", async () => {
      const store = await make();
      expect((await store.create(D, "task", task(D, 1))).ok).toBe(true);
      await world(store, false);
      expect((await store.create(C, "task", task(C, 2))).ok).toBe(true);
    });
    it("keeps the history in order, once, and ends at close", async () => {
      const store = await make();
      const w = await world(store);
      const j = await marketingOpenJob(w.env, { client: C, kind: "logo",
        title: "Logo", by });
      const n = j.ok ? j.job.number : "";
      for (const kind of ["sign-off", "client-approval", "delivered"] as
        const) {
        const r = await marketingLogEvent(w.env, { client: C, job: n, by, kind,
          what: kind });
        expect(r.ok).toBe(true);
      }
      const late = await marketingLogEvent({ store, now: () =>
        "2026-01-01T00:00:00.000Z" }, { client: C, job: n, by,
        kind: "closed", what: "closed" });
      expect(late).toMatchObject({ ok: false, code: "out-of-order" });
      const all = (await store.list(C, "job-history")) as any;
      expect(all.records.map((x: any) => x.record.seq))
        .toEqual([1, 2, 3, 4]);
      const key = `${n}/000002`;
      expect(await store.replace(C, "job-history", all.records[1].record,
        1)).toMatchObject({ ok: false, code: "create-only" });
      expect(await store.remove(C, "job-history", key, 1))
        .toMatchObject({ ok: false, code: "create-only" });
      await marketingLogEvent(w.env, { client: C, job: n, by, kind: "closed",
        what: "closed" });
      expect(await marketingLogEvent(w.env, { client: C, job: n, by,
        kind: "delivered", what: "again" }))
        .toMatchObject({ ok: false, code: "job-closed" });
    });
    it("runs a step's loop and files all it makes in the tree",
      async () => {
        const store = await make();
        const w = await world(store);
        const j = await marketingOpenJob(w.env, { client: C,
          kind: "website", title: "Website", order: KIT_ORDER, by });
        const n = j.ok ? j.job.number : "";
        const k = { client: C, job: n, artifact: "creative-brief",
          kind: "review", role: "quality-reviewer", round: 1 } as const;
        const rev = { kind: "agent", id: "quality-reviewer" } as const;
        const ok = async (r: Promise<{ ok: boolean }>) =>
          expect((await r).ok).toBe(true);
        await ok(marketingFileOrderFile(w.env, { client: C,
          jobNumber: n, version: 1, sections: { "client-brief": ["b1"] },
          at: w.now(), by }));
        await ok(marketingStartJobStep(w.env, k, rev, "model-a", 1));
        await ok(marketingRaisePoint(w.env, k, rev, POINT));
        expect(await marketingCloseStep(w.env, k, rev, "approved"))
          .toMatchObject({ ok: false, code: "refused" });
        expect(await marketingClosePoint(w.env, k, rev, "P1", "fixed"))
          .toMatchObject({ ok: false, code: "refused" });
        await ok(marketingAnswerPoint(w.env, k, by, "P1", "Now AED 99."));
        await ok(marketingClosePoint(w.env, k, rev, "P1", "fixed"));
        await ok(marketingCloseStep(w.env, k, rev, "approved"));
        const doc = fx("stored-document", C);
        doc.envelope = { ...doc.envelope, client: C };
        await fileCited(store, C, { ...doc, jobNumber: n } as never);
        const saved = { ...doc, jobNumber: n };
        await ok(underYes(store, C, saved, () =>
          marketingSaveVersion(w.env, by, saved)));
        const kinds = (await store.list(C, "job-history") as any).records
          .map((x: any) => x.record.kind);
        expect(kinds).toEqual(["opened", "order-file", "step-started",
          "point-raised",
          "point-answered", "point-closed", "step-closed",
          "version-saved"]);
        await ok(marketingFileReview(w.env, { id: uid(20), client: C,
          jobNumber: n, artifact: "creative-brief", version: 1,
          reviewer: "quality-reviewer", verdict: "approved",
          summary: "Clear offer.", at: w.now() }));
        await ok(marketingFileTest(w.env, { id: uid(21), client: C,
          jobNumber: n, scenario: "Read the page on a phone",
          expected: "No scroll", actual: "No scroll", passed: true,
          costUsd: 0, by, at: w.now() }));
        await ok(marketingFileCost(w.env, by, fx("cost-entry", C,
          { id: uid(22), jobNumber: n })));
        const base = `clients/C-0042/jobs/${n}-website`;
        const tree = await marketingJobFolder(store, C, n);
        const paths = tree.ok ? tree.files.map((f) => f.path) : [];
        expect(paths).toEqual(expect.arrayContaining([
          `${base}/history.jsonl`, `${base}/costs.json`,
          `${base}/steps/creative-brief/record.json`,
          `${base}/order-file/v1/order-file.json`,
          `${base}/steps/onboarding-pack/v1/document.json`,
          `${base}/order-file/onboarding-pack.json`,
          `${base}/reviews/creative-brief-${uid(20)}.json`,
          `${base}/tests/${uid(21)}.json`, `${base}/order-file/`]));
        const all = await marketingClientFolder(store, C);
        expect(all.ok && marketingFolderTree(all.files))
          .toContain("jobs/");
      });
  });
}

const POINT = { id: "P1", text: "The offer is vague.", rule: "brief",
  kind: "blocking", section: "offer", raisedBy: "quality-reviewer",
  round: 1 } as const;

/** A fixed run of one job on a Store: the same calls, the same clock,
 * so two Stores can be compared by the folder each gives. */
export async function jobScenario(store: MarketingStore) {
  const w = await world(store);
  const j = await marketingOpenJob(w.env, { client: C, kind: "website",
    title: "Website", order: KIT_ORDER, by });
  const n = j.ok ? j.job.number : "";
  const rev = { kind: "agent", id: "quality-reviewer" } as const;
  const k = { client: C, job: n, artifact: "creative-brief",
    kind: "review", role: "quality-reviewer", round: 1 } as const;
  await marketingFileOrderFile(w.env, { client: C, jobNumber: n,
    version: 1, sections: { "client-brief": ["b1"] }, at: w.now(), by });
  await marketingStartJobStep(w.env, k, rev, "model-a", 1);
  await marketingRaisePoint(w.env, k, rev, { id: "P1", text: "Vague.",
    rule: "brief", kind: "blocking", section: "offer",
    raisedBy: "quality-reviewer", round: 1 });
  await marketingAnswerPoint(w.env, k, by, "P1", "Now says AED 99.");
  await marketingClosePoint(w.env, k, rev, "P1", "fixed");
  await marketingCloseStep(w.env, k, rev, "approved");
  const doc = fx("stored-document", C);
  doc.envelope = { ...doc.envelope, client: C };
  await fileCited(store, C, { ...doc, jobNumber: n } as never);
  const saved = { ...doc, jobNumber: n };
  await underYes(store, C, saved, () =>
    marketingSaveVersion(w.env, by, saved));
  await marketingFileCost(w.env, by, fx("cost-entry", C,
    { id: uid(22), jobNumber: n }));
  const all = await marketingClientFolder(store, C);
  return { client: C, job: n, files: all.ok ? all.files : [] };
}
