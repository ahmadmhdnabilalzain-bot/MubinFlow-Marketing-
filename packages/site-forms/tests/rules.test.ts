// The rules around a submit: consent in both languages, the spam
// guard before any door, a flagged lead held for the client, and a
// failing door named as a hold that a resend can finish.
import { describe, expect, it } from "vitest";
import { consentLine, FormSpec } from "../src";
import { json, post, spec, T0, upsertOk, upserted, world } from "./kit";
import { clientLine, filedArabic }
  from "../../../org/client-arabic/lines";

describe("consent", () => {
  it("refuses an enquiry with the box unticked, in either language",
    async () => {
      const w = await world();
      for (const lang of ["en", "ar"]) {
        const a: any = await w.form.submit(post({ lang, consent: "" }));
        expect(a).toMatchObject({ ok: false, code: "no-consent" });
        expect(a.notice).toBe(lang === "en"
          ? "Please tick the box to agree before sending."
          : clientLine("site-forms.noConsent").ar);
      }
      expect(w.crm.seen).toHaveLength(0);
      expect(w.mail.posts()).toHaveLength(0);
    });
  it("needs the moment the box was ticked, and a believable one",
    async () => {
      const w = await world();
      const gone = post(); delete (gone as any).consentAt;
      expect(await w.form.submit(gone)).toMatchObject({ ok: false,
        code: "no-consent" });
      for (const consentAt of [T0 + 3_600_000, T0 - 2 * 86_400_000]) {
        expect(await w.form.submit(post({ consentAt: String(consentAt) })))
          .toMatchObject({ ok: false, code: "invalid-input" });
      }
      expect(w.crm.seen).toHaveLength(0);
    });
  it("words the line for each language, and names the business",
    () => {
      const s = FormSpec.parse(spec());
      expect(consentLine(s, "en")).toMatch(/^I agree that Demo Bakery/);
      expect(consentLine(s, "ar")).toBe(clientLine("site-forms.consent",
        { business: "مخبز العرض" }).ar);
      expect(filedArabic("site-forms.consent"))
        .toMatch(/^أوافق على أن تستخدم \{business\}/);
      for (const l of ["en", "ar"] as const) {
        expect(consentLine(s, l)).not.toMatch(
          /compli|certif|PDPL|حماية البيانات/i);
      }
    });
});

describe("spam guard at the door", () => {
  it("refuses a filled trap and a link farm unsent",
    async () => {
      const w = await world();
      const cases: [object, string][] = [
        [{ website: "https://x.example" }, "trap field filled"],
        [{ message: "https://a.example https://b.example" }, "2 links"]];
      for (const [over, why] of cases) {
        const a: any = await w.form.submit(post(over));
        expect(a).toMatchObject({ ok: false, code: "spam" });
        expect(a.reasons.join(" ")).toContain(why);
        expect(a.notice).toBe("We could not accept this message.");
      }
      expect(w.crm.seen).toHaveLength(0);
      expect(w.mail.posts()).toHaveLength(0);
    });
  it("keeps a send with a doubtful time, and marks it for the client",
    async () => {
      const w = await world(upsertOk, {}, spec({ destination: "inbox" }));
      const a: any = await w.form.submit(post({
        openedAt: String(T0 - 500) }));
      expect(a.ok).toBe(true);
      const sent = w.mail.posts().map((p: any) =>
        Buffer.from(Object.values<number>(p.body)).toString()).join();
      expect(sent).toContain("Please check");
      expect(sent).toContain("sent faster than a person types");
    });
  it("holds a flagged lead for the client and still thanks the visitor",
    async () => {
      const w = await world(upsertOk, {}, spec({ destination: "crm" }));
      const a: any = await w.form.submit(post({
        email: "x.person@mailinator.com" }));
      expect(a.ok).toBe(true);
      expect(a.receipt.doors).toEqual([{ door: "crm",
        state: "held-for-client" }]);
      expect(w.crm.seen).toHaveLength(0);
      const held: any = await w.crm.crm.heldLeads("demo-bakery");
      expect(held.held).toHaveLength(1);
    });
});

describe("a repeat is held for the client, not lost", () => {
  it("holds a second send of the same email and phone", async () => {
    const w = await world(upsertOk, {}, spec({ destination: "crm" }));
    await w.form.submit(post());
    const b: any = await w.form.submit(post({
      submissionId: "sub-again-01" }));
    expect(b.ok).toBe(true);
    expect(b.receipt.doors[0].state).toBe("held-for-client");
    expect(w.crm.posts()).toHaveLength(1);
    expect(((await w.crm.crm.heldLeads("demo-bakery")) as any).held)
      .toHaveLength(1);
  });
});

describe("a failing door is a named hold", () => {
  const down = (r: any, u: URL) => r.method === "POST"
    && u.pathname.endsWith("/batch/upsert")
    ? json(500, { message: "down" }) : undefined;

  it("names the CRM, says what the inbox took, and a fresh send finishes",
    async () => {
      let fail = true;
      const w = await world((r, u) => fail ? down(r, u)
        : upsertOk(r, u));
      const p = post();
      const a: any = await w.form.submit(p);
      expect(a).toMatchObject({ ok: false, code: "held" });
      expect(a.hold.failed).toEqual([{ door: "crm",
        reason: expect.any(String) }]);
      expect(a.hold.handed.map((d: any) => d.door)).toEqual(["inbox"]);
      expect(a.notice).toMatch(/send it again in a few minutes/);
      fail = false;
      expect(await w.form.submit(p)).toMatchObject({ ok: false,
        code: "held" });
      const b: any = await w.form.submit(post({
        submissionId: "sub-resent-1", phone: "" }));
      expect(b.ok).toBe(true);
      expect(b.receipt.doors.map((d: any) => d.door))
        .toEqual(["crm", "inbox"]);
      expect(w.crm.posts()).toHaveLength(2);
    });
  it("names the inbox when the mail provider refuses", async () => {
    const w = await world(upsertOk, { post: () => json(500,
      { message: "down" }) });
    const a: any = await w.form.submit(post());
    expect(a).toMatchObject({ ok: false, code: "held" });
    expect(a.hold.failed[0].door).toBe("inbox");
    expect(a.hold.handed.map((d: any) => d.door)).toEqual(["crm"]);
  });
  it("names a missing door and a mail cap, never a silent loss",
    async () => {
      const w = await world(upsertOk, {}, spec({ destination: "crm" }));
      const { crm: _off, ...noCrm } = w.doors;
      const lone = (await import("../src")).createFormHandler(
        spec({ destination: "crm" }), noCrm);
      expect(await lone.submit(post())).toMatchObject({ ok: false,
        code: "held", hold: { failed: [{ door: "crm",
          reason: "no-door" }] } });
      const m = await world();
      let last: any;
      for (let i = 0; i < 15; i++) last = await m.form.submit(post());
      expect(last).toMatchObject({ ok: false, code: "held" });
      expect(last.hold.failed[0]).toMatchObject({ door: "inbox" });
      expect(last.hold.failed[0].reason).toContain("weekly-cap");
    });
  it("puts nothing of the visitor in the hold", async () => {
    const w = await world((r, u) => down(r, u));
    const a = await w.form.submit(post());
    const s = JSON.stringify(a);
    for (const v of ["Amal", "Haddad", "amal@customers", "Sharjah",
      "+97150"]) expect(s).not.toContain(v);
    expect(upserted(w)).toBeDefined();
  });
});
