// writeLead screens first: a clean lead is written, a held one is
// kept with its reasons and not sent, a released one is written.
import { describe, expect, it } from "vitest";
import { CLIENT, json, lead, rig, type Route } from "./kit";

const hub: Route = (r, u) =>
  r.method === "POST" && u.pathname ===
    "/crm/v3/objects/contacts/batch/upsert"
    ? json(200, { status: "COMPLETE", results: [{ id: "77",
      new: true, properties: {} }] }) : undefined;
const fake = (over: object = {}) => lead({
  person: { email: "x.person@mailinator.com", lastName: "Khan" },
  ...over });

describe("writeLead screens first", () => {
  it("writes a clean lead and holds nothing", async () => {
    const r = await rig(hub);
    const a: any = await r.crm.writeLead(r.cap, CLIENT, lead());
    expect(a).toMatchObject({ ok: true, id: "77" });
    expect((await r.crm.heldLeads(CLIENT) as any).held).toEqual([]);
    expect(r.posts()).toHaveLength(1);
  });
  it("holds a flagged lead with its reason and sends nothing", async () => {
    const r = await rig(hub);
    const a: any = await r.crm.writeLead(r.cap, CLIENT, fake());
    expect(a).toMatchObject({ ok: true, held: true, written: false });
    expect(a.reasons[0]).toMatch(/disposable email domain/);
    const l: any = await r.crm.heldLeads(CLIENT);
    expect(l.held).toHaveLength(1);
    expect(l.held[0].id).toBe(a.id);
    expect(r.seen).toHaveLength(0);
  });
  it("writes a held lead once it is released", async () => {
    const r = await rig(hub);
    const a: any = await r.crm.writeLead(r.cap, CLIENT, fake());
    const b: any = await r.crm.releaseLead(r.cap, CLIENT, a.id);
    expect(b).toMatchObject({ ok: true, id: "77", released: true });
    expect(r.posts()).toHaveLength(1);
    expect((await r.crm.heldLeads(CLIENT) as any).held).toEqual([]);
    expect(await r.crm.releaseLead(r.cap, CLIENT, a.id))
      .toMatchObject({ ok: false, code: "not-found" });
  });
  it("keeps one held lead when the same key arrives again", async () => {
    const r = await rig(hub);
    const l = fake();
    const a: any = await r.crm.writeLead(r.cap, CLIENT, l);
    const b: any = await r.crm.writeLead(r.cap, CLIENT, l);
    expect(b.id).toBe(a.id);
    expect((await r.crm.heldLeads(CLIENT) as any).held).toHaveLength(1);
  });
  it("needs the worker capability to release", async () => {
    const r = await rig(hub);
    const a: any = await r.crm.writeLead(r.cap, CLIENT, fake());
    const adapter = r.host.capabilities.adapter as never;
    expect(await r.crm.releaseLead(adapter, CLIENT, a.id))
      .toMatchObject({ ok: false, code: "not-permitted" });
    expect((await r.crm.heldLeads(CLIENT) as any).held).toHaveLength(1);
  });
  it("puts a lead back when its release fails to write", async () => {
    const r = await rig(() => json(500, { message: "down" }));
    const a: any = await r.crm.writeLead(r.cap, CLIENT, fake());
    const b: any = await r.crm.releaseLead(r.cap, CLIENT, a.id);
    expect(b.ok).toBe(false);
    expect((await r.crm.heldLeads(CLIENT) as any).held).toHaveLength(1);
  });
});
