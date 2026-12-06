import { describe, expect, it } from "vitest";
import { addJob, addPiece, rig, uid, OPERATOR } from "./kit";

const ask = (r: any, more = {}) => r.meter.mayAttempt({ client: r.client,
  piece: uid(1), step: "shot-1-gen", callEstimate: 900000, ...more });
const release = (n: number, step = "shot-1-gen") => ({ release: uid(n),
  signedBy: OPERATOR, piece: uid(1), step });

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
  it("allows the third attempt exactly once with a release", async () => {
    const r = await twoUsed();
    const a: any = await ask(r, { release: release(40) });
    expect(a).toMatchObject({ ok: true, attemptNumber: 3,
      beyondRules: ["third-attempt"] });
    expect(a.via.release.release).toBe(uid(40));
    await addJob(r, 12, uid(1), { attempt: 3, via: a.via,
      beyondRules: a.beyondRules });
    expect(await ask(r, { release: release(40), callEstimate: 100 }))
      .toMatchObject({ ok: false, code: "third-attempt" });
  });
  it("refuses a release by anyone but an operator", async () => {
    const r = await twoUsed();
    const bad = { ...release(41),
      signedBy: { userId: "u", name: "N", role: "client-owner" } };
    expect(await ask(r, { release: bad })).toMatchObject(
      { ok: false, code: "third-attempt" });
    expect(await ask(r, { release: release(42, "edit-1") }))
      .toMatchObject({ ok: false, code: "third-attempt" });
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
});
