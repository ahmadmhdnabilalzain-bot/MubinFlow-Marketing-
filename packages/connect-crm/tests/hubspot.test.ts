// HubSpot: contacts and deals read in pages; a lead written once.
import { describe, expect, it } from "vitest";
import { bodyOf, CLIENT, json, lead, rig, type Route } from "./kit";

const ok = (a: any) => {
  expect(a.ok, JSON.stringify(a)).toBe(true); return a;
};
const contact = (id: string) => ({ id, properties: { email: `${id}@x.example`,
  firstname: "A", lastname: "B", phone: null, mf_lead_source: "referral" },
createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-02-01T00:00:00Z" });

const hub: Route = (r, u) => {
  if (u.origin !== "https://api.hubapi.com") return undefined;
  if (r.method === "GET" && u.pathname === "/crm/v3/objects/contacts") {
    return u.searchParams.get("after") === "2"
      ? json(200, { results: [contact("3")] })
      : json(200, { results: [contact("1"), contact("2")],
        paging: { next: { after: "2", link: "https://x" } } });
  }
  if (r.method === "GET" && u.pathname === "/crm/v3/objects/deals") {
    return json(200, { results: [{ id: "9", properties: { dealname: "Box",
      amount: "1200.50", dealstage: "won", pipeline: "default",
      closedate: null }, createdAt: "c", updatedAt: "u" }] });
  }
  if (r.method === "POST" && u.pathname ===
    "/crm/v3/objects/contacts/batch/upsert") {
    return json(200, { status: "COMPLETE", results: [{ id: "77",
      new: true, properties: {} }] });
  }
  return undefined;
};

describe("HubSpot reads", () => {
  it("follows paging and sends the key only in the header", async () => {
    const r = await rig(hub);
    const a = ok(await r.crm.readContacts(CLIENT, { provider: "hubspot" }));
    expect(a.items.map((c: any) => c.id)).toEqual(["1", "2", "3"]);
    expect(a.items[0]).toMatchObject({ email: "1@x.example",
      source: "referral" });
    expect(a.partial).toBe(false);
    for (const q of r.seen) {
      expect(q.url).not.toContain(r.keys["hubspot"]);
      expect(q.headers["authorization"]).toBe(`Bearer ${r.keys["hubspot"]}`);
    }
  });

  it("stops at the page limit and returns the cursor", async () => {
    const r = await rig(hub, { maxPages: 1 });
    const a = ok(await r.crm.readContacts(CLIENT, { provider: "hubspot" }));
    expect(a).toMatchObject({ partial: true, next: "2" });
    const b = ok(await r.crm.readContacts(CLIENT, { provider: "hubspot",
      cursor: a.next }));
    expect(b.items.map((c: any) => c.id)).toEqual(["3"]);
  });

  it("reads deals with the amount as a number", async () => {
    const r = await rig(hub);
    const a = ok(await r.crm.readDeals(CLIENT, { provider: "hubspot" }));
    expect(a.items[0]).toMatchObject({ name: "Box", amount: 1200.5,
      stage: "won" });
    expect(a.items[0].closeDate).toBeUndefined();
  });

  it("refuses a cursor that is not plain, and no provider", async () => {
    const r = await rig(hub);
    expect(await r.crm.readContacts(CLIENT, { provider: "hubspot",
      cursor: "a&b=1" })).toMatchObject({ ok: false,
      code: "invalid-input" });
    expect(await r.crm.readContacts(CLIENT, { provider: "pipedrive" }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(r.seen).toHaveLength(0);
  });
});

describe("HubSpot lead write", () => {
  it("upserts on email with source and basis, once per key", async () => {
    const r = await rig(hub);
    const l = lead();
    const a = ok(await r.crm.writeLead(r.cap, CLIENT, l));
    expect(a).toMatchObject({ id: "77", action: "created",
      source: "website-form", basis: "consent", replayed: false });
    const sent = bodyOf(r.posts()[0] as any).inputs[0];
    expect(sent).toMatchObject({ idProperty: "email",
      id: "amal@customers.example" });
    expect(sent.properties).toMatchObject({ mf_lead_source: "website-form",
      mf_consent_basis: "consent", mf_consent_how: "form",
      mf_lead_source_detail: "eid-box-landing" });
    const b = ok(await r.crm.writeLead(r.cap, CLIENT, l));
    expect(b.replayed).toBe(true);
    expect(r.posts()).toHaveLength(1);
  });

  it("uses the host's own field names", async () => {
    const r = await rig(hub, { hubspotFields: { source: "lead_src" } });
    ok(await r.crm.writeLead(r.cap, CLIENT, lead()));
    expect(bodyOf(r.posts()[0] as any).inputs[0].properties)
      .toMatchObject({ lead_src: "website-form" });
  });
});
