// Zoho CRM: contacts and deals read by page token; a lead upserted.
import { describe, expect, it } from "vitest";
import { bodyOf, CLIENT, json, lead, rig, type Route } from "./kit";

const ok = (a: any) => {
  expect(a.ok, JSON.stringify(a)).toBe(true); return a;
};
const zoho: Route = (r, u) => {
  if (u.origin !== "https://www.zohoapis.eu") return undefined;
  if (r.method === "GET" && u.pathname === "/crm/v8/Contacts") {
    return u.searchParams.get("page_token") === "tok1"
      ? json(200, { data: [{ id: "2", Email: "b@x.example",
        Last_Name: "B" }], info: { more_records: false } })
      : json(200, { data: [{ id: "1", Email: "a@x.example",
        Last_Name: "A", MF_Lead_Source: "referral" }],
      info: { more_records: true, next_page_token: "tok1" } });
  }
  if (r.method === "GET" && u.pathname === "/crm/v8/Deals") {
    return json(200, { data: [{ id: "5", Deal_Name: "Box", Amount: 300,
      Stage: "Qualification", Pipeline: { name: "Std", id: "1" } }],
    info: { more_records: false } });
  }
  if (r.method === "POST" && u.pathname === "/crm/v8/Leads/upsert") {
    return json(200, { data: [{ code: "SUCCESS", status: "success",
      action: "update", details: { id: "900" } }] });
  }
  return undefined;
};
const eu = { zohoApiDomain: "https://www.zohoapis.eu" };

describe("Zoho reads", () => {
  it("asks for fields, pages by token, uses the data centre", async () => {
    const r = await rig(zoho, eu);
    const a = ok(await r.crm.readContacts(CLIENT, { provider: "zoho" }));
    expect(a.items.map((c: any) => c.id)).toEqual(["1", "2"]);
    expect(a.items[0].source).toBe("referral");
    const q = new URL(r.seen[0]!.url);
    expect(q.searchParams.get("fields")).toContain("Email");
    expect(q.searchParams.get("per_page")).toBe("200");
    expect(r.seen[0]!.headers["authorization"])
      .toBe(`Zoho-oauthtoken ${r.keys["zoho"]}`);
  });

  it("reads deals; a lookup comes back as its name", async () => {
    const r = await rig(zoho, eu);
    const a = ok(await r.crm.readDeals(CLIENT, { provider: "zoho" }));
    expect(a.items[0]).toMatchObject({ name: "Box", amount: 300,
      pipeline: "Std" });
  });

  it("ignores an api domain that is not Zoho's", async () => {
    const r = await rig(zoho, { zohoApiDomain: "https://evil.example" });
    await r.crm.readContacts(CLIENT, { provider: "zoho" });
    expect(new URL(r.seen[0]!.url).origin)
      .toBe("https://www.zohoapis.com");
  });
});

describe("Zoho lead write", () => {
  it("upserts a lead on Email and triggers no workflow", async () => {
    const r = await rig(zoho, eu);
    const a = ok(await r.crm.writeLead(r.cap, CLIENT,
      lead({ provider: "zoho", consent: { basis: "contract",
        note: "existing order 4411 for the same customer" } })));
    expect(a).toMatchObject({ id: "900", action: "updated",
      basis: "contract" });
    const b = bodyOf(r.posts()[0] as any);
    expect(b).toMatchObject({ duplicate_check_fields: ["Email"],
      trigger: [] });
    expect(b.data[0]).toMatchObject({ Email: "amal@customers.example",
      Last_Name: "Haddad", MF_Lead_Source: "website-form",
      MF_Consent_Basis: "contract" });
    expect(b.data[0].MF_Consent_Note).toContain("order 4411");
  });

  it("passes on a record-level error", async () => {
    const r = await rig((q, u) => u.pathname === "/crm/v8/Leads/upsert"
      ? json(207, { data: [{ code: "INVALID_DATA", status: "error",
        message: "invalid data" }] }) : undefined, eu);
    expect(await r.crm.writeLead(r.cap, CLIENT, lead({ provider: "zoho" })))
      .toMatchObject({ ok: false, code: "platform-error" });
  });
});
