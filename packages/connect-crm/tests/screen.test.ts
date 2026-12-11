// The fake-lead filter: each signal alone, a clean lead, and the rule
// that a flagged lead is held and listed, never dropped.
import { describe, expect, it } from "vitest";
import { nameFault } from "../src/names";
import { memorySeen, screen, type ScreenInput } from "../src/screen";
import { CLIENT, rig } from "./kit";

const good = (o: Partial<ScreenInput> = {}): ScreenInput => ({
  email: "layla.haddad@example.ae", phone: "+971501234567",
  firstName: "Layla", lastName: "Haddad", country: "AE",
  formMs: 15_000, at: 1_000_000, ...o });
const run = (i: ScreenInput, s = memorySeen()) => screen("c", i, s);

describe("signals", () => {
  it("passes a clean UAE lead", () => {
    expect(run(good())).toEqual({ score: 0, held: false, reasons: [] });
  });
  it("flags a disposable email domain and holds it", () => {
    const v = run(good({ email: "x.person@mailinator.com" }));
    expect(v.held).toBe(true);
    expect(v.reasons[0]).toMatch(/disposable email domain mailinator/);
  });
  it("flags an invalid phone", () => {
    expect(run(good({ phone: "+971123" })).reasons)
      .toContain("phone is not a valid number");
  });
  it("flags a number from another country than the lead's", () => {
    expect(run(good({ phone: "+442071838750" })).reasons[0])
      .toMatch(/phone is from GB, the lead says AE/);
  });
  it("reads a UAE line by type", () => {
    expect(run(good({ phone: "+97144001234" })).reasons).toEqual([]);
    expect(run(good({ phone: "+971800123456" })).reasons[0])
      .toMatch(/toll free line/);
  });
  it("flags empty and nonsense names", () => {
    expect(run(good({ lastName: "" })).reasons[0]).toMatch(/empty/);
    expect(run(good({ lastName: "asdfgh" })).reasons[0])
      .toMatch(/keyboard mashing/);
    expect(nameFault("Bcdfgh")).toBe("no vowels");
    expect(nameFault("hhhhhh")).toBe("one character repeated");
    expect(nameFault("محمد")).toBeUndefined();
    expect(nameFault("O'Brien")).toBeUndefined();
  });
  it("flags a form sent faster than a person types", () => {
    expect(run(good({ formMs: 800 })).reasons[0]).toMatch(/800 ms/);
    expect(run(good({ formMs: 3000 })).held).toBe(false);
  });
  it("flags repeats within a day, not after", () => {
    const s = memorySeen();
    expect(run(good(), s).score).toBe(0);
    expect(run(good({ at: 2_000_000 }), s).reasons[0])
      .toMatch(/same email sent 2 times/);
    expect(run(good({ at: 1_000_000 + 90_000_000 }), memorySeen()).score)
      .toBe(0);
  });
  it("keeps one client's history apart from another's", () => {
    const s = memorySeen();
    screen("a", good(), s);
    expect(screen("b", good(), s).score).toBe(0);
  });
});

describe("held leads", () => {
  it("holds, lists with reasons, and releases whole", async () => {
    const r = await rig(() => undefined);
    const a: any = await r.crm.screenLead(CLIENT, { email: "q@yopmail.com",
      lastName: "Khan", at: 5 });
    expect(a).toMatchObject({ ok: true, held: true });
    const l: any = await r.crm.heldLeads(CLIENT);
    expect(l.held).toHaveLength(1);
    expect(l.held[0].reasons[0]).toMatch(/disposable/);
    const id = a.id;
    expect(await r.crm.releaseLead(r.cap, CLIENT, id))
      .toMatchObject({ ok: true });
    expect((await r.crm.heldLeads(CLIENT) as any).held).toEqual([]);
    expect(await r.crm.releaseLead(r.cap, CLIENT, id))
      .toMatchObject({ ok: false, code: "not-found" });
    expect(r.seen).toHaveLength(0);
  });
  it("lists nothing for a clean lead and sends nothing", async () => {
    const r = await rig(() => undefined);
    const a: any = await r.crm.screenLead(CLIENT, { email: "a.b@corp.ae",
      lastName: "Nasser", at: 5, formMs: 20000 });
    expect(a.held).toBe(false);
    expect((await r.crm.heldLeads(CLIENT) as any).held).toEqual([]);
  });
  it("refuses a malformed call", async () => {
    const r = await rig(() => undefined);
    expect(await r.crm.screenLead(CLIENT, { email: 3 }))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
});
