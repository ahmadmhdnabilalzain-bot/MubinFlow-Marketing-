// LEDGER 5cr: the hosting PDF holds only the client's own companies'
// steps, never an invented value, plain one-action steps, and no Arabic
// a reviewer has not passed.
import { describe, expect, it } from "vitest";
import { stepProblems } from "../src/guide-plain-check";
import { maskedPictures } from "../src/guide-pictures";
import {
  marketingHostingMissing, marketingHostingPack, marketingPackArabicLines,
  marketingPackCompany, marketingPackSections,
} from "../src/hosting";
import type { PackInput } from "../src/hosting-types";

const base: PackInput = { client: "Noor Clay Studio", domain:
  "noor-clay-example.ae", company: "AEserver", files: "cpanel",
ip: "192.0.2.10", zip: "noor-clay-site.zip" };
const html = (i: Partial<PackInput>, lang: "en" | "ar" = "en",
  draft = false) => {
  const r = marketingHostingPack({ ...base, ...i }, lang,
    { draft, pictures: maskedPictures() });
  if (!r.ok) throw new Error(r.refusal);
  return r;
};

describe("the client's company only", () => {
  it.each([["e& (Etisalat)", "etisalat"], ["Etisalat", "etisalat"],
    ["du", "du"], ["Tasjeel.ae", "tasjeel"], ["Hostinger", "hostinger"],
    ["Some Host LLC", "other"]])("%s is %s", (name, id) => {
    expect(marketingPackCompany(name)).toBe(id);
  });
  it("e& gets the e& buttons and no other company's", () => {
    const t = html({ company: "e& (Etisalat)" }).html;
    expect(t).toContain("ADD MORE CNAME");
    expect(t).not.toMatch(/AEserver|GoDaddy|Tasjeel|smeservices/);
  });
  it("du gets the request to send, not a button", () => {
    const t = html({ company: "du", files: "other" }).html;
    expect(t).toContain("smeservices.business@du.ae");
    expect(t).toContain("value 192.0.2.10");
  });
  it("any other company gets a message naming it", () => {
    expect(html({ company: "Some Host" }).html).toContain(
      "We hold no guide for Some Host");
  });
  it("every pack warns about mail and names the undo", () => {
    for (const company of ["Cloudflare", "du", "GoDaddy"]) {
      const t = html({ company, files: "other" }).html;
      expect(t).toContain("mail.protection.outlook.com");
      expect(t).toContain("smtp.google.com");
      expect(t).toContain("undo");
    }
  });
});

describe("our folders stay off the live site", () => {
  it.each(["cpanel", "hostinger", "other"] as const)("%s", (files) => {
    expect(html({ files }).html).toContain(
      "Delete guide, reports and README.txt");
  });
  it("Pages gets the folder cleaned before upload", () => {
    const t = html({ company: "Cloudflare", files: "cloudflare-pages" }).html;
    expect(t.indexOf("Delete guide, reports"))
      .toBeLessThan(t.indexOf("Deploy site"));
  });
});

describe("a picture is not shown for the wrong record", () => {
  it("GoDaddy shows each screen once", () => {
    const shots = [...html({ company: "GoDaddy" }).html
      .matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]);
    expect(shots.length).toBeGreaterThan(0);
    expect(new Set(shots).size).toBe(shots.length);
  });
});

describe("nothing is invented", () => {
  it("refuses without the server address", () => {
    const { ip: _ip, ...rest } = base;
    const r = marketingHostingPack(rest, "en");
    expect(r.ok).toBe(false);
  });
  it("refuses Cloudflare Pages for a domain held elsewhere", () => {
    const r = marketingHostingPack({ ...base, files: "cloudflare-pages" },
      "en");
    expect(r.ok).toBe(false);
  });
  it("escapes what the client typed", () => {
    expect(html({ client: "<img src=x>" }).html).not.toContain("<img src=x>");
  });
});

describe("plain steps (LEDGER 4nf)", () => {
  const cases: Partial<PackInput>[] = [{ company: "Hostinger",
    files: "hostinger" }, { company: "du", files: "other" },
  { company: "e&" }, { company: "Cloudflare", files: "cloudflare-pages" },
  { company: "Some Host" }];
  it.each(cases)("%o: one short action a step", (c) => {
    const bad: string[] = [];
    for (const s of marketingPackSections({ ...base, ...c })) {
      for (const x of s.steps) {
        for (const lang of ["en", "ar"] as const) {
          bad.push(...stepProblems(x.text[lang], lang)
            .map((p) => `${s.id}.${x.id} ${lang}: ${p}`));
        }
      }
    }
    expect(bad).toEqual([]);
  });
});

describe("Arabic waits for its check (LEDGER 4me)", () => {
  it("serves English and says Arabic is being prepared", () => {
    const r = html({}, "ar");
    expect(r.lang).toBe("en");
    expect(r.arabicHeld).toBe(marketingPackArabicLines().length);
    expect(r.html).toContain("يجري إعداد");
  });
  it("a review draft is stamped", () => {
    const r = html({}, "ar", true);
    expect(r.draft).toBe(true);
    expect(r.html).toContain("مسودة");
  });
  it("keeps an address left to right in Arabic", () => {
    expect(html({}, "ar", true).html).toContain(
      "<bdi dir=\"ltr\">https://noor-clay-example.ae</bdi>");
  });
  it("keeps a bracketed company name whole in Arabic", () => {
    const t = html({ company: "e& (Etisalat)" }, "ar", true).html;
    expect(t).toContain("<bdi dir=\"ltr\">e&amp; (Etisalat)</bdi>");
  });
});

describe("a delivery without the PDF is named", () => {
  it("lists what is missing per language", () => {
    expect(marketingHostingMissing(["index.html"], ["en", "ar"]))
      .toEqual(["guide/hosting-en.pdf", "guide/hosting-ar.pdf"]);
    expect(marketingHostingMissing(["guide/hosting-en.pdf"])).toEqual([]);
  });
});
