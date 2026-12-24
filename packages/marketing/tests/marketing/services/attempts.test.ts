import { describe, expect, it } from "vitest";
import { addJob, addPiece, fx, rig, uid, OPERATOR } from "./kit";

const ask = (r: any, more = {}) => r.meter.mayAttempt({ client: r.client,
  piece: uid(1), step: "shot-1-gen", callEstimate: 900000, ...more });
const release = (n: number, step = "shot-1-gen") => ({ release: uid(n),
  signedBy: OPERATOR, piece: uid(1), step });
/** Stores an operator's release on the piece, as the Store holds it. */
async function store(r: any, rel: object) {
  const cur: any = await r.host.ports.store.get(r.client, "piece", uid(1));
  const w: any = await r.host.ports.store.replace(r.client, "piece",
    { ...cur.record, operatorRelease: rel }, cur.version);
  expect(w.ok).toBe(true);
}

async function twoUsed() {
  const r = await rig();
  await addPiece(r, 1);
  await addJob(r, 10, uid(1), { attempt: 1 });
  await addJob(r, 11, uid(1), { attempt: 2 });
  return r;
}

describe("meter: attempts", () => {
  it("allows the first and second attempt, and stores nothing", async () => {
    const r = await rig();
    await addPiece(r, 1);
    expect(await ask(r)).toMatchObject({ ok: true, attemptNumber: 1 });
    await addJob(r, 10, uid(1));
    expect(await ask(r)).toMatchObject({ ok: true, attemptNumber: 2 });
    const l: any = await r.host.ports.store.list(r.client, "media-job");
    expect(l.records).toHaveLength(1);
  });
  it("refuses a third attempt without a release, and says so in audit",
    async () => {
      const r = await twoUsed();
      expect(await ask(r)).toMatchObject(
        { ok: false, code: "third-attempt" });
      const t: any = await r.host.ports.audit.list(r.client);
      expect(t.entries).toHaveLength(1);
      const l: any = await r.host.ports.store.list(r.client, "media-job");
      expect(l.records).toHaveLength(2);
    });
  it.each([40, 41])("planted, no stored release buys a third (4k)",
    async (n) => {
      const r = await twoUsed();
      await store(r, release(n));
      for (const more of [{}, { releaseId: uid(n) },
        { release: release(n) }]) {
        expect(await ask(r, more)).toMatchObject(
          { ok: false, code: "third-attempt" });
      }
    });
  it("refuses an undeclared step, a job in flight, a foreign piece",
    async () => {
      const r = await twoUsed();
      expect(await ask(r, { step: "nope" })).toMatchObject(
        { ok: false, code: "undeclared-step" });
      await addJob(r, 13, uid(1), { state: "queued", attempt: 1,
        actualCost: undefined, result: undefined, stepId: "edit-1" });
      expect(await ask(r, { step: "edit-1" })).toMatchObject(
        { ok: false, code: "job-in-flight" });
      expect(await ask(r, { piece: uid(99) })).toMatchObject(
        { ok: false, code: "not-owned" });
    });
  it("planted, no stored decision buys a third (4k)", async () => {
    const r = await twoUsed();
    const d = fx("attempt-decision", r.client, { id: uid(60),
      piece: uid(1), step: "shot-1-gen", refused: "third-attempt",
      choice: "allow-one" });
    const w: any = await r.host.ports.store.create(r.client,
      "attempt-decision", d);
    expect(w.ok).toBe(true);
    for (const more of [{}, { decisionId: uid(60) }]) {
      expect(await ask(r, more)).toMatchObject(
        { ok: false, code: "third-attempt" });
    }
  });
});
