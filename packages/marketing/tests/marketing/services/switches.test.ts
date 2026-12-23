import { describe, expect, it } from "vitest";
import { marketingLevel } from "@payroll/engine/marketing";
import { marketingSwitches } from "../../../src/marketing";
import { plannedRig, storePost } from "./people-kit";

const list = async (r: any, c: string) =>
  ((await r.host.ports.store.list(r.client, c)) as any).records
    .map((x: any) => x.record);
const sw = async (r: any) => ((await r.host.ports.store
  .get(r.client, "switch", r.client)) as any).record;
const kinds = async (r: any, status: string) =>
  (await list(r, "standing-release")).filter((x: any) => x.status === status)
    .map((x: any) => x.kind).sort();
const review = (r: any, to: string, session = r.owner) =>
  r.switches.setReview({ session, client: r.client, review: to });
const audits = async (r: any, kind: string) =>
  ((await r.host.ports.audit.list(r.client)) as any).entries
    .filter((e: any) => e.kind === kind);

describe("the review switch", () => {
  it("turns review off: level 2, the paid plan's record is issued",
    async () => {
      const r = await plannedRig();
      expect(await kinds(r, "active")).not.toContain("released-paid-plan");
      expect(await review(r, "off")).toMatchObject({ ok: true, level: 2,
        already: false });
      expect(await sw(r)).toMatchObject({ review: "off", level: 2,
        changed: "review", changedBy: { role: "client-owner" } });
      expect(await kinds(r, "active")).toContain("released-paid-plan");
      const recs = await list(r, "standing-release");
      const use = await list(r, "standing-usage");
      expect(use).toHaveLength(recs.length);
      expect((await audits(r, "switch"))).toHaveLength(1);
    });
  it("turning review off releases nothing that was waiting", async () => {
    const r = await plannedRig();
    const a = await storePost(r, 1);
    const before = (await list(r, "release")).length;
    await review(r, "off");
    expect(await list(r, "release")).toHaveLength(before);
    const g: any = await r.host.ports.store.get(r.client, "action", a.id);
    expect(g.record.state).toBe("stored");
    expect(g.record.allowedBy).toEqual({ by: "awaiting",
      person: "client" });
  });
  it("turns review on again: what was above level 1 ends", async () => {
    const r = await plannedRig();
    await review(r, "off");
    await review(r, "on");
    expect(await kinds(r, "ended")).toEqual(["released-paid-plan"]);
    expect(await sw(r)).toMatchObject({ review: "on", level: 1 });
  });
  it("is the client owner's alone", async () => {
    const r = await plannedRig();
    for (const session of [r.member, r.operator]) {
      expect(await review(r, "off", session))
        .toMatchObject({ ok: false, code: "wrong-role" });
    }
    expect(await r.switches.setReview({ session: r.other, client: r.client,
      review: "off" })).toMatchObject({ ok: false, code: "not-this-client" });
    expect((await sw(r)).review).toBe("on");
  });
  it("changes nothing when it is already so, and audits once", async () => {
    const r = await plannedRig();
    const outs: any[] = await Promise.all(Array.from({ length: 20 },
      (_, i) => (i % 2 ? marketingSwitches(r.ports as any) : r.switches)
        .setReview({ session: r.owner, client: r.client, review: "off" })));
    expect(outs.every((o) => o.ok)).toBe(true);
    expect(outs.filter((o) => !o.already)).toHaveLength(1);
    expect(await audits(r, "switch")).toHaveLength(1);
    expect((await kinds(r, "active")).filter((k: string) =>
      k === "released-paid-plan")).toHaveLength(1);
  });
  it("only changes the switch before a plan is approved", async () => {
    const r = await plannedRig();
    const w: any = await r.host.ports.store.get(r.client, "switch", r.client);
    await r.host.ports.store.replace(r.client, "switch",
      { ...w.record, planApproved: false, level: 0 }, w.version);
    expect(await review(r, "off")).toMatchObject({ ok: true, level: 0 });
  });
});

describe("pause and resume", () => {
  const pause = (r: any, session: string, reason = "Checking an account") =>
    r.switches.pause({ session, client: r.client, reason });
  const resume = (r: any, session: string) =>
    r.switches.resume({ session, client: r.client });
  it("a client pause gives level 0 and keeps who paused", async () => {
    const r = await plannedRig();
    expect(await pause(r, r.owner)).toMatchObject({ ok: true, level: 0 });
    const s = await sw(r);
    expect(s.pauses.at(-1)).toMatchObject({ by: { role: "client-owner",
      userId: "u-owner-1" }, reason: "Checking an account" });
    expect(marketingLevel(s)).toMatchObject({ level: 0,
      why: { reason: "paused" } });
    expect(await kinds(r, "active")).toEqual([]);
  });
  it("resume ends the pause, keeps its record and brings level back",
    async () => {
      const r = await plannedRig();
      await pause(r, r.owner);
      expect(await resume(r, r.owner)).toMatchObject({ ok: true, level: 1 });
      const s = await sw(r);
      expect(s.pauses.at(-1)).toMatchObject({ by: { role: "client-owner" },
        endedAt: expect.any(String) });
      expect((await kinds(r, "active")).length).toBeGreaterThan(0);
    });
  it("an operator pause keeps the operator's name, and the client "
    + "cannot lift it", async () => {
    const r = await plannedRig();
    expect(await pause(r, r.operator)).toMatchObject({ ok: true, level: 0 });
    const s = await sw(r);
    expect(s.pauses.at(-1).by.role).toBe("operator");
    expect(s.changedBy).toMatchObject({ role: "operator", userId:
      "u-op-1" });
    expect(s.changed).toBe("pause");
    expect(await resume(r, r.owner))
      .toMatchObject({ ok: false, code: "pause-held-by-operator" });
    expect((await sw(r)).level).toBe(0);
    expect(await resume(r, r.operator)).toMatchObject({ ok: true,
      level: 1 });
    expect(await sw(r)).toMatchObject({ changed: "resume",
      changedBy: { role: "operator" } });
  });
  it("two pauses need both to lift", async () => {
    const r = await plannedRig();
    await pause(r, r.owner);
    await pause(r, r.operator);
    expect(await resume(r, r.owner)).toMatchObject({ ok: true, level: 0 });
    expect(await resume(r, r.operator)).toMatchObject({ ok: true,
      level: 1 });
  });
  it("is refused to a member; resume with none open is refused",
    async () => {
      const r = await plannedRig();
      expect(await pause(r, r.member))
        .toMatchObject({ ok: false, code: "wrong-role" });
      expect(await resume(r, r.owner))
        .toMatchObject({ ok: false, code: "nothing-to-end" });
    });
  it("the same person pausing twice makes one pause", async () => {
    const r = await plannedRig();
    await pause(r, r.owner);
    expect(await pause(r, r.owner)).toMatchObject({ ok: true,
      already: true });
    expect((await sw(r)).pauses.filter((p: any) => !p.endedAt))
      .toHaveLength(1);
  });
});

describe("the two settings", () => {
  const replies = (r: any, v: string, session = r.owner) =>
    r.switches.setReplies({ session, client: r.client, replies: v });
  it("the replies setting issues the reply rules, and ends them",
    async () => {
      const r = await plannedRig();
      expect(await kinds(r, "active")).not.toContain("reply-rules");
      expect(await replies(r, "agents")).toMatchObject({ ok: true,
        already: false });
      expect(await kinds(r, "active")).toContain("reply-rules");
      expect(await replies(r, "client")).toMatchObject({ ok: true });
      expect(await kinds(r, "active")).not.toContain("reply-rules");
      const st: any = await r.host.ports.store.get(r.client, "settings",
        r.client);
      expect(st.record.replies).toBe("client");
      expect(await audits(r, "setting")).toHaveLength(2);
    });
  it("is the client owner's alone, and says when nothing changes",
    async () => {
      const r = await plannedRig();
      for (const session of [r.member, r.operator]) {
        expect(await replies(r, "agents", session))
          .toMatchObject({ ok: false, code: "wrong-role" });
      }
      await replies(r, "agents");
      expect(await replies(r, "agents")).toMatchObject({ ok: true,
        already: true });
    });
  it("the Arabic check is turned off and on by the owner", async () => {
    const r = await plannedRig();
    const set = (v: boolean, session = r.owner) =>
      r.switches.setArabicCheck({ session, client: r.client,
        arabicCheck: v });
    expect(await set(false)).toMatchObject({ ok: true });
    const st: any = await r.host.ports.store.get(r.client, "settings",
      r.client);
    expect(st.record.arabicCheck).toBe(false);
    expect(await set(true, r.operator))
      .toMatchObject({ ok: false, code: "wrong-role" });
    expect(await set(true)).toMatchObject({ ok: true });
    expect(await audits(r, "setting")).toHaveLength(2);
  });
});
