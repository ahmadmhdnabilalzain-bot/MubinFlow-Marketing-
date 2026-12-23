// The block: both languages, right to left Arabic, the consent line,
// the trap field, escaping, and fields the spec turns off.
import { describe, expect, it } from "vitest";
import { CONSENT_LINES, FormSpec, renderBlock, renderBlocks } from "../src";
import { spec } from "./kit";
import { clientGroupShown, clientLine, filedArabic }
  from "../../../org/client-arabic/lines";

const s = FormSpec.parse(spec());

describe("form block", () => {
  it("is English left to right and Arabic right to left", () => {
    const en = renderBlock(s, "en");
    const ar = renderBlock(s, "ar");
    expect(en).toContain('lang="en" dir="ltr"');
    expect(ar).toContain(clientGroupShown("site-forms.send")
      ? 'lang="ar" dir="rtl"' : 'lang="en" dir="ltr"');
    expect(en).toContain("Email address");
    expect(ar).toContain(clientLine("site-forms.email").ar);
  });
  it("shows the consent line, unticked and required, in both", () => {
    for (const lang of ["en", "ar"] as const) {
      const h = renderBlock(s, lang);
      expect(h).toContain(CONSENT_LINES[lang](s.business[lang]));
      expect(h).toMatch(
        /type="checkbox" name="consent" value="yes" required>/);
      expect(h).not.toMatch(/<input[^>]*\bchecked\b/);
    }
    expect(renderBlock(s, "ar")).toContain("مخبز العرض");
    expect(renderBlock(s, "en")).toContain("Demo Bakery");
  });
  it("carries a trap field people cannot see and the ids", () => {
    const h = renderBlock(s, "en");
    expect(h).toContain('name="website" tabindex="-1" autocomplete="off"');
    expect(h).toContain('aria-hidden="true"');
    for (const n of ["formId", "lang", "submissionId", "openedAt",
      "consentAt"]) expect(h).toContain(`name="${n}"`);
  });
  it("holds no script: the site runtime fills the ids and times", () => {
    for (const lang of ["en", "ar"] as const) {
      expect(renderBlock(s, lang)).not.toMatch(/<script/i);
    }
  });
  it("gives one block for each language the form speaks", () => {
    expect(Object.keys(renderBlocks(s))).toEqual(["en", "ar"]);
    const one = FormSpec.parse(spec({ languages: ["ar"] }));
    expect(Object.keys(renderBlocks(one))).toEqual(["ar"]);
  });
  it("leaves out fields that are off and marks required ones", () => {
    const h = renderBlock(FormSpec.parse(spec({ phone: "off",
      message: "required" })), "en");
    expect(h).not.toContain('name="phone"');
    expect(h).toMatch(/<textarea[^>]*name="message"[^>]*required>/);
  });
  it("escapes the business name and refuses markup in a spec", () => {
    const e = FormSpec.parse(spec({ business: { en: "Tom & Co",
      ar: "مخبز العرض" } }));
    expect(renderBlock(e, "en")).toContain("Tom &amp; Co");
    expect(() => FormSpec.parse(spec({ business: { en: "<b>x</b>",
      ar: "مخبز" } }))).toThrow();
    expect(() => FormSpec.parse(spec({ action: "javascript:alert(1)" })))
      .toThrow();
  });
  it("needs the door the destination names", () => {
    expect(() => FormSpec.parse(spec({ crm: undefined }))).toThrow();
    expect(() => FormSpec.parse(spec({ inbox: undefined }))).toThrow();
    expect(FormSpec.parse(spec({ destination: "inbox",
      crm: undefined }))).toBeTruthy();
  });
});

describe("until the gate passes", () => {
  it("the client reads the English where Arabic is not yet gated", () => {
    const l = clientLine("site-forms.send");
    expect(l.en).toBeTruthy();
    const shown = clientGroupShown("site-forms.send");
    expect(l.ar).toBe(shown ? filedArabic("site-forms.send") : l.en);
  });
});

describe("the form words follow the gate", () => {
  it("shows English in the Arabic block until the group is gated", () => {
    const h = renderBlock(s, "ar");
    const send = clientLine("site-forms.send");
    expect(h).toContain(`>${send.ar}</button>`);
    if (!clientGroupShown("site-forms.send")) {
      expect(send.ar).toBe("Send");
    }
  });
});
