// A form on a built site reaches the client's CRM or inbox: the real
// connectors run on recorded stand-ins for HubSpot and Mailgun.
import { describe, expect, it } from "vitest";
import { spec, post, world, upserted, DOMAIN } from "./kit";
import { clientLine }
  from "../../../org/client-arabic/lines";

const text = (r: { body?: Uint8Array } | undefined) =>
  new TextDecoder().decode(r?.body ?? new Uint8Array());

describe("submit to the CRM", () => {
  it("writes the lead with its source and the consent tick", async () => {
    const w = await world(undefined, {}, spec({ destination: "crm" }));
    const a: any = await w.form.submit(post());
    expect(a.ok).toBe(true);
    expect(a.receipt.doors).toEqual([{ door: "crm", state: "written",
      ref: "77" }]);
    const c = upserted(w).inputs[0].properties;
    expect(c).toMatchObject({ email: "amal@customers.example",
      lastname: "Haddad", firstname: "Amal", phone: "+971501234567",
      mf_lead_source: "website-form", mf_lead_source_detail: "contact",
      mf_consent_basis: "consent", mf_consent_how: "form" });
    expect(c.mf_consent_given_at).toContain("2026-12-07T06:59:55");
    expect(w.mail.posts()).toHaveLength(0);
  });
  it("thanks the visitor in the language they used", async () => {
    const w = await world(undefined, {}, spec({ destination: "crm" }));
    const en: any = await w.form.submit(post());
    const ar: any = await w.form.submit(post({ lang: "ar",
      email: "huda@customers.example", name: "هدى القاسمي" }));
    expect(en.notice).toMatch(/^Thank you/);
    expect(ar.notice).toBe(clientLine("site-forms.received").ar);
  });
});

describe("submit to the inbox", () => {
  it("sends the client's mailbox one note with the enquiry", async () => {
    const w = await world(undefined, {}, spec({ destination: "inbox" }));
    const a: any = await w.form.submit(post());
    expect(a).toMatchObject({ ok: true });
    expect(a.receipt.doors[0]).toMatchObject({ door: "inbox",
      state: "delivered" });
    expect(w.crm.seen).toHaveLength(0);
    const m = w.mail.posts().find((r) => r.url.endsWith("/messages"));
    const t = text(m);
    expect(t).toContain("orders@demobakery.example");
    expect(t).toContain("Do you deliver an Eid box to Sharjah?");
    expect(t).toContain("amal@customers.example");
    expect(t).toContain(`hello@${DOMAIN}`);
  });
});

describe("submit to both", () => {
  it("hands the same enquiry to each door once, even on a resend",
    async () => {
      const w = await world();
      const p = post();
      const a: any = await w.form.submit(p);
      expect(a.receipt.doors.map((d: any) => d.door))
        .toEqual(["crm", "inbox"]);
      const b: any = await w.form.submit(p);
      expect(b.ok).toBe(true);
      expect(w.crm.posts()).toHaveLength(1);
      expect(w.mail.posts().filter((r) => r.url.endsWith("/messages")))
        .toHaveLength(1);
    });
  it("turns away a form that is not this one, or a language it lacks",
    async () => {
      const w = await world(undefined, {}, spec({ languages: ["en"] }));
      expect(await w.form.submit(post({ formId: "other" })))
        .toMatchObject({ ok: false, code: "wrong-form" });
      expect(await w.form.submit(post({ lang: "ar" })))
        .toMatchObject({ ok: false, code: "wrong-form" });
      expect(w.crm.seen).toHaveLength(0);
    });
  it("refuses a post that is not a worker's, or malformed, unsent",
    async () => {
      const w = await world();
      const f = (await import("../src")).createFormHandler(spec(),
        { ...w.doors, cap: w.crm.host.capabilities.adapter });
      expect(await f.submit(post())).toMatchObject({ ok: false,
        code: "not-permitted" });
      for (const bad of [null, "x", {}, post({ email: "no" }),
        post({ extra: "1" }), post({ phone: "abc" }),
        post({ name: "" }), post({ openedAt: "-4" })]) {
        expect(await w.form.submit(bad)).toMatchObject({ ok: false,
          code: "invalid-input" });
      }
      expect(w.crm.seen).toHaveLength(0);
      expect(w.mail.posts()).toHaveLength(0);
    });
  it("reads a UAE number written the local way and keeps others",
    async () => {
      const w = await world(undefined, {}, spec({ destination: "crm" }));
      await w.form.submit(post({ phone: "+971 4 123 4567" }));
      expect(upserted(w).inputs[0].properties.phone)
        .toBe("+97141234567");
    });
});
