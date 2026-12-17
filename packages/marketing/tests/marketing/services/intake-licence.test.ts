import { describe, expect, it } from "vitest";
import { rig, type Rig } from "./intake-kit";

const read = async (r: Rig, text: string, more: object = {}) => {
  const ref = await r.put(text, "licence");
  return (r.intake as any).readLicence({ session: r.owner,
    client: r.client, ref, ...more });
};
const advice = async (r: Rig) =>
  (await r.inbox({ kind: "operator" })).filter(
    (x: any) => x.kind === "operator-advice");

describe("the trade licence", () => {
  it("answers regulated for a regulated activity", async () => {
    const r = await rig();
    const a = await read(r, "Medical clinic");
    expect(a).toMatchObject({ ok: true, verdict: "regulated",
      regulated: true, applied: true, tableVersion: 1 });
    expect((await r.profile()).regulated).toMatchObject({
      value: true, verdict: "regulated", source: "licence-activity" });
  });
  it("answers not regulated for ordinary activities only", async () => {
    const r = await rig();
    await r.setRegulated(false);
    const a = await read(r, "Coffee\nBakery");
    expect(a).toMatchObject({ verdict: "not-regulated", regulated: false,
      applied: true });
    expect((await r.profile()).regulated.value).toBe(false);
  });
  it("is regulated with one ordinary and one regulated activity",
    async () => {
      const r = await rig();
      await r.setRegulated(false);
      const a = await read(r, "Coffee\nPharmacy and medicine");
      expect(a).toMatchObject({ verdict: "regulated", regulated: true });
      expect((await r.profile()).regulated.value).toBe(true);
    });
  it("reads a licence in Arabic only", async () => {
    const r = await rig();
    await r.setRegulated(false);
    expect(await read(r, "عيادة")).toMatchObject({ verdict: "regulated" });
    const q = await rig();
    await q.setRegulated(false);
    expect(await read(q, "قهوة\nمخبز")).toMatchObject({
      verdict: "not-regulated", applied: true });
  });
  it("treats empty, image-only and unreadable as regulated", async () => {
    for (const t of ["   ", "IMAGE-ONLY", "BOOM", "UNSUPPORTED"]) {
      const r = await rig();
      await r.setRegulated(false);
      const a = await read(r, t);
      expect(a, t).toMatchObject({ ok: true, verdict: "unsure",
        regulated: true, applied: true });
      expect((await r.profile()).regulated.value).toBe(true);
    }
  });
  it("answers unsure, as regulated, with no table stored", async () => {
    const r = await rig({}, null);
    await r.setRegulated(false);
    const a = await read(r, "Coffee");
    expect(a).toMatchObject({ verdict: "unsure", regulated: true,
      tableVersion: null });
    expect((await r.profile()).regulated).toMatchObject({
      verdict: "unsure", value: true });
  });
  it("writes the whole answer, and what it replaced", async () => {
    const r = await rig();
    await r.setRegulated(false);
    await read(r, "Medical clinic");
    expect((await r.profile()).regulated).toMatchObject({
      verdict: "regulated", source: "licence-activity", tableVersion: 1,
      sectors: ["health"], earlier: "not-regulated" });
    await read(r, "Coffee", { confirmSession: r.operator });
    const g: any = (await r.profile()).regulated;
    expect(g.verdict).toBe("not-regulated");
    expect(g.confirmedBy.role).toBe("operator");
  });
  it("marks a prohibited client as unable to advertise", async () => {
    const r = await rig();
    await read(r, "Casino");
    const { marketingMayAdvertise } = await import("@payroll/contract");
    expect(marketingMayAdvertise(await r.profile())).toBe(false);
  });
  it("stops at prohibited, tells the operator once, holds the flag",
    async () => {
      const r = await rig();
      await r.setRegulated(false);
      const a = await read(r, "Casino");
      expect(a).toMatchObject({ verdict: "prohibited", regulated: true });
      await read(r, "Casino");
      expect((await advice(r)).filter((x: any) =>
        x.refersTo[0] === "licence-prohibited")).toHaveLength(1);
    });
  it("waits for the operator to move from regulated to not regulated",
    async () => {
      const r = await rig();
      await r.setRegulated(true);
      const a = await read(r, "Coffee");
      expect(a).toMatchObject({ verdict: "not-regulated", applied: false,
        waitingFor: "operator" });
      expect((await r.profile()).regulated.value).toBe(true);
      expect((await advice(r)).filter((x: any) =>
        x.refersTo[0] === "confirm-not-regulated")).toHaveLength(1);
      await read(r, "Coffee");
      expect((await advice(r))).toHaveLength(1);
      const stand = await read(r, "Coffee", { confirmSession: r.owner });
      expect(stand.applied).toBe(false);
      const ok = await read(r, "Coffee", { confirmSession: r.operator });
      expect(ok).toMatchObject({ applied: true, waitingFor: null });
      expect((await r.profile()).regulated.value).toBe(false);
    });
  it("keeps the licence's text as data and audits the change", async () => {
    const r = await rig();
    await read(r, "Medical clinic");
    const m = (await r.list(r.client, "customer-material"))[0];
    expect(m.textData).toBe("Medical clinic");
    const t: any = await r.host.ports.audit.list(r.client);
    // one for the attached file, one for the verdict
    expect(t.entries.filter((e: any) => e.kind === "setting"))
      .toHaveLength(2);
  });
  it("is one answer for twenty at once and two instances", async () => {
    const r = await rig();
    await r.setRegulated(false);
    const ref = await r.put("Casino", "licence");
    const other = r.make();
    const all: any[] = await Promise.all(Array.from({ length: 20 },
      (_, n) => (n % 2 ? r.intake : other).readLicence({
        session: r.owner, client: r.client, ref })));
    expect(all.every((a) => a.ok && a.verdict === "prohibited")).toBe(true);
    expect(await r.list(r.client, "customer-material")).toHaveLength(1);
    const t: any = await r.host.ports.audit.list(r.client);
    expect(t.entries.filter((e: any) => e.kind === "setting"))
      .toHaveLength(2);
    expect((await advice(r))).toHaveLength(1);
  });
  it("refuses with no profile and another client's file",
    async () => {
      const r = await rig();
      const theirs = await r.put("Clinic", "licence", "other-shop");
      const a: any = await (r.intake as any).readLicence({
        session: r.owner, client: r.client, ref: theirs });
      expect(a.code).toBe("file-not-found");
      const none = await rig();
      await none.host.ports.store.remove(none.client, "profile",
        none.client, 1);
      expect((await read(none, "Clinic")).code).toBe("no-profile");
    });
  it("never turns a client away for an activity off the list (4gh)",
    async () => {
      const r = await rig();
      await r.setRegulated(false);
      const a = await read(r, "Camel racing trophies");
      expect(a.verdict).not.toBe("prohibited");
      const { marketingMayAdvertise } = await import("@payroll/contract");
      expect(marketingMayAdvertise(await r.profile())).toBe(true);
      expect((await advice(r)).filter((x: any) =>
        /declin|refus|reject/.test(x.refersTo[0]))).toHaveLength(0);
    });
});
