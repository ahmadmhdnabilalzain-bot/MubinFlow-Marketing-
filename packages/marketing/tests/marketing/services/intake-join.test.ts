import { describe, expect, it } from "vitest";
import { rig } from "./intake-kit";

const SECRET = "AKIAIOSFODNN7EXAMPLE";

describe("the guards run inside every intake call", () => {
  it("refuses notes holding a secret and stores nothing", async () => {
    const r = await rig();
    const out: any = await r.intake.saveDetails({ session: r.owner,
      client: r.client, notesData: `our key is ${SECRET} ok` });
    expect(out.ok).toBe(false);
    expect(out.message).toContain("key");
    expect(JSON.stringify(out)).not.toContain(SECRET);
    const held: any = await r.host.ports.store.get(r.client, "intake",
      r.client);
    expect(held.ok).toBe(false);
  });
  it("refuses a link holding a secret too", async () => {
    const r = await rig();
    const out: any = await r.intake.saveDetails({ session: r.owner,
      client: r.client, website: "https://x.ae/?password=Hunter2xx" });
    expect(out.ok).toBe(false);
  });
  it("keeps clean notes as before", async () => {
    const r = await rig();
    const out: any = await r.intake.saveDetails({ session: r.owner,
      client: r.client, notesData: "We sell coffee in Dubai." });
    expect(out.ok).toBe(true);
  });
  it("refuses a file whose text holds a secret, never kept", async () => {
    const r = await rig();
    const ref = await r.put(`menu\npassword: Hunter2xx\n`);
    const out: any = await r.intake.attach({ session: r.owner,
      client: r.client, files: [{ purpose: "other", ref }] });
    expect(out.files[0].status).toBe("refused");
    expect(await r.list(r.client, "customer-material")).toEqual([]);
  });
  it("keeps a clean file", async () => {
    const r = await rig();
    const ref = await r.put("menu and prices");
    const out: any = await r.intake.attach({ session: r.owner,
      client: r.client, files: [{ purpose: "other", ref }] });
    expect(out.files[0].status).toBe("stored");
  });
  it("stops an unreachable goal before the reader is called", async () => {
    let calls = 0;
    const r = await rig({ reader: async () => {
      calls++; return { ok: true, text: "menu" }; } });
    const ref = await r.put("menu");
    const out: any = await r.intake.attach({ session: r.owner,
      client: r.client, files: [{ purpose: "other", ref }],
      goal: { budget: 100, goalResults: 100,
        costPerResult: { low: 5, mid: 8, high: 12 } } });
    expect(out.ok).toBe(false);
    expect(out.message).toContain("goal");
    expect(calls).toBe(0);
  });
  it("lets a reachable goal through to the work", async () => {
    const r = await rig();
    const ref = await r.put("menu");
    const out: any = await r.intake.attach({ session: r.owner,
      client: r.client, files: [{ purpose: "other", ref }],
      goal: { budget: 1000, goalResults: 10,
        costPerResult: { low: 5, mid: 8, high: 12 } } });
    expect(out.ok).toBe(true);
  });
  it("refuses a goal that is not a number", async () => {
    const r = await rig();
    const out: any = await r.intake.gaps({ session: r.owner,
      client: r.client, goal: { budget: "lots", goalResults: 1 } });
    expect(out.ok).toBe(false);
  });
});
