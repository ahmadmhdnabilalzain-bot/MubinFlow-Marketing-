// The floor is the whole reference list (LEDGER 4nt): the approval of a
// page and the client's approval or release of a visual piece need a
// verdict beside every reference of the kind that has pictures. Each
// rule has a planted fault below.
import { describe, expect, it } from "vitest";
import {
  marketingPicturesOf, marketingReferencesOf,
} from "@payroll/contract";
import {
  marketingFileVisualVerdict, marketingFinalApproval,
  marketingMemoryStore, marketingOpenJob,
  type MarketingJobEnv, type MarketingStore,
} from "../../src/marketing";
import {
  marketingApproveDocument, marketingReleaseDocument,
  type MarketingDocumentArgs,
} from "../../src/marketing/services/queue-document";
import { evidenceOf, passVisual, visualVerdictOf } from "./floor-kit";

const OP = "operator-own", C = "rimal-cafe";
const agent = { kind: "agent", id: "creative-director" } as const;
const client = { kind: "client", id: "owner" } as const;

async function world() {
  const store: MarketingStore = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 17, 9, 0, t++))
    .toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: agent });
  return { env, store, now, job: j.ok ? j.job.number : "" };
}
type W = Awaited<ReturnType<typeof world>>;
const approve = (w: W, version: number) => marketingFinalApproval(w.env,
  client, { client: C, jobNumber: w.job, version, at: w.now(),
    approvedBy: { name: "Layla", role: "founder" }, proof: "chat" });
const why = (r: { ok: boolean; message?: string }) =>
  r.ok ? "" : r.message ?? "";
const web = marketingReferencesOf("page").map((r) => r.id);

describe("a page's final approval needs the whole list", () => {
  it("refuses with no verdict, and accepts one beside every site",
    async () => {
      const w = await world();
      expect(why(await approve(w, 1))).toContain("no passing verdict");
      expect((await passVisual(w.env, C, "page", w.job, "v1")).ok)
        .toBe(true);
      expect((await approve(w, 1)).ok).toBe(true);
    });
  it("refuses a verdict below one reference only", async () => {
    const w = await world();
    w.env.evidence = evidenceOf("page");
    const v = visualVerdictOf({ client: C, kind: "page", subject: w.job,
      version: "v1", ours: 8, evidence: w.env.evidence });
    const one = web[20]!;
    const low = visualVerdictOf({ client: C, kind: "page", subject: w.job,
      version: "v1", ours: 8, evidence: w.env.evidence });
    low.references = low.references.map((r) => r.id === one
      ? { ...r, scores: { ...r.scores, type: 9.9 } } : r);
    expect(v.outcome).toBe("pass");
    // the figures no longer follow, so the filing is refused outright
    expect((await marketingFileVisualVerdict(w.env, low)).ok).toBe(false);
    const fall = visualVerdictOf({ client: C, kind: "page", subject: w.job,
      version: "v1", ours: 5, evidence: w.env.evidence });
    expect(fall.outcome).toBe("fail");
    expect((await marketingFileVisualVerdict(w.env, fall)).ok).toBe(true);
    expect(why(await approve(w, 1))).toContain("no passing verdict");
  });
  it("4nu refuses the approval while a category aspect is missing",
    async () => {
      const w = await world();
      await passVisual(w.env, C, "page", w.job, "v1");
      const full = w.env.evidence!;
      const id = web[0]!;
      w.env.evidence = { ...full, [id]: marketingPicturesOf({
        pictures: ["c.png"], aspects: { type: { pictures: ["x"] } } }) };
      expect(why(await approve(w, 1))).toContain(
        `category not closed: ${id} lacks`);
      w.env.evidence = full;
      expect((await approve(w, 1)).ok).toBe(true);
    });
  it("our own site: the owner's pass of that version counts",
    async () => {
      const w = await world();
      w.env.ownerPassed = 1;
      expect(why(await approve(w, 2)))
        .toContain("v2 has no passing verdict");
      expect((await approve(w, 1)).ok).toBe(true);
    });
  it("refuses a pass of another version of the build", async () => {
    const w = await world();
    await passVisual(w.env, C, "page", w.job, "v1");
    expect(why(await approve(w, 2))).toContain("v2 has no passing verdict");
  });
  it("refuses a verdict that left out a reference with pictures",
    async () => {
      const w = await world();
      w.env.evidence = evidenceOf("page");
      const v = visualVerdictOf({ client: C, kind: "page", subject: w.job,
        version: "v1", ours: 9, evidence: w.env.evidence,
        only: web.slice(1) });
      const r = await marketingFileVisualVerdict(w.env, v);
      expect(why(r)).toContain(`not judged beside: ${web[0]}`);
    });
  it("refuses while a reference is not seen: no pass can be filed",
    async () => {
      const w = await world();
      const seen = evidenceOf("page");
      delete (seen as Record<string, unknown>)[web[3]!];
      w.env.evidence = seen;
      const v = visualVerdictOf({ client: C, kind: "page",
        subject: w.job, version: "v1", ours: 9, evidence: seen });
      expect(v.outcome).toBe("fail");
      expect(v.notSeen).toEqual([web[3]]);
      expect((await marketingFileVisualVerdict(w.env, v)).ok).toBe(true);
      expect(why(await approve(w, 1))).toContain("no passing verdict");
    });
});

/** What the service answered inside its transaction. */
async function inTx(w: W, f: (tx: never) => Promise<unknown>) {
  let got: unknown;
  const t = await w.store.transaction(C, async (tx) => {
    try { got = await f(tx as never); } catch (e) { got = { ok: false,
      message: String((e as Error).stack) }; }
    return got as never;
  });
  if (got === undefined) throw new Error(JSON.stringify(t));
  return got as { ok: boolean; message?: string };
}
const args = (artifact: string, key: string, version = 1):
  MarketingDocumentArgs => ({
  client: C, signer: { userId: "u1", name: "Layla",
    role: "client-owner" }, today: "2026-12-17", artifact, version,
  proof: "chat", key });

describe("a visual piece's approval and release need a pass", () => {
  it("refuses the client's approval of a post with no verdict",
    async () => {
      const w = await world();
      const r = await inTx(w, (tx) =>
        marketingApproveDocument(tx, args("design-deliverable", "p1")));
      expect(why(r)).toContain("post p1 1 has no passing verdict");
    });
  it("refuses the release too, and a pass of another version",
    async () => {
      const w = await world();
      await passVisual(w.env, C, "post", "p1", "1");
      const r = await inTx(w, (tx) =>
        marketingReleaseDocument(tx, { ...args("design-deliverable", "p1",
          2), visualEvidence: w.env.evidence }));
      expect(why(r)).toContain("post p1 2 has no passing verdict");
    });
  it("lets a post with its pass reach the engine's own rules",
    async () => {
      const w = await world();
      await passVisual(w.env, C, "post", "p1", "1");
      const r = await inTx(w, (tx) =>
        marketingApproveDocument(tx, { ...args("design-deliverable",
          "p1"), visualEvidence: w.env.evidence }));
      // no such document is stored: the floor gate let it by
      expect(why(r)).toBe("no such document");
    });
  it("asks nothing of a document that is no visual piece", async () => {
    const w = await world();
    const r = await inTx(w, (tx) =>
      marketingApproveDocument(tx, args("client-brief", "p1")));
    expect(why(r)).toBe("no such document");
  });
});
