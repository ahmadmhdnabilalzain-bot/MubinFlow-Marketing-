// LEDGER 4rx, 5ei: every website zip carries the set-up guide as a PDF
// in English and in formal Arabic, covering every host and any other
// one, with the client's own host first when they named one. These fail
// when a zip lacks it, a host drops out, or a rule of its words breaks.
import { describe, expect, it } from "vitest";
import { marketingClientArabicGroups } from "@payroll/contract";
import {
  marketingBuildZip, marketingDeliverZip, marketingGuideHtml,
  marketingGuideMissing, marketingGuideOrder, marketingRecordHosting,
  MARKETING_GUIDE_PATHS, type GuideAnswer,
} from "../../src/marketing";
import { GUIDE_PAGES, GUIDE_READ_ON } from
  "../../src/marketing/services/zip-guide-pages";
import { pdfText } from "../../../web-read/src/pdf";
import {
  agent, C, client, ready, readZipBytes, reportsFor, RIGHTS, SITE, world,
} from "./zip-kit";

const EN = "guide/website-guide-en.pdf";
const AR = "guide/website-guide-ar.pdf";
const LETTERS = /[\u0600-\u06FF]/;
const WANTED = ["godaddy", "namecheap", "cloudflare", "squarespace",
  "hostinger", "porkbun", "ae", "netlify", "vercel", "cloudflare-pages",
  "github-pages", "cpanel", "any", "dns", "https", "check", "back"];
/** What each section is found by in the English PDF. */
const IN_PDF = ["GoDaddy", "Namecheap", "Cloudflare Registrar",
  "Squarespace Domains", "Hostinger", "Porkbun", ".ae", "Netlify",
  "Vercel", "Cloudflare Pages", "GitHub Pages", "cPanel",
  "Any other host", "File Manager", "FTP", "DNS records", "HTTPS",
  "Check that your website is live", "How to go back",
  "Who to write to"];

/** A PDF's text on one line, so a wrapped name is still found. */
const flat = async (b: Uint8Array) =>
  (await pdfText(b)).text.replace(/\s+/g, " ");

async function delivered(host?: GuideAnswer & { host?: string }) {
  const w = await world();
  await ready(w);
  const rec = await marketingRecordHosting(w.env, { client: C,
    jobNumber: w.job, host: "other", domain: "demo-bakery.ae",
    registrar: "not yet chosen", dnsHolder: "unknown", at: w.now(),
    by: client, ...host } as never);
  expect(rec.ok ? "" : rec.message).toBe("");
  const kept = new Map<string, Buffer>();
  const d = await marketingDeliverZip(w.env, agent, { client: C,
    job: w.job, version: 1, name: "Rimal Cafe", files: SITE,
    reports: reportsFor(), rights: RIGHTS, pageRate: async () => [],
    keep: (n, b) => { kept.set(n, b); return `d/${n}`; } });
  expect(d.ok ? "" : d.message).toBe("");
  return { d, zip: readZipBytes(kept.get(`${w.job}-v1.zip`) as Buffer) };
}

describe("5ei: the PDF guide is a fixed part of every website zip", () => {
  it("is in the delivered zip in both languages, with every host",
    async () => {
      const { d, zip } = await delivered();
      expect(GUIDE_PAGES.map((p) => p.id)).toEqual(WANTED);
      expect(MARKETING_GUIDE_PATHS).toEqual([EN, AR]);
      expect([...zip.keys()].filter((k) => k.startsWith("guide/")))
        .toEqual([EN, AR]);
      for (const path of [EN, AR]) {
        const bytes = zip.get(path) as Buffer;
        expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
        const got = await pdfText(bytes);
        expect(got.pages, path).toBeGreaterThan(4);
        // host names stay Latin in both languages
        const text = got.text.replace(/\s+/g, " ");
        for (const n of IN_PDF.slice(0, 12).filter((x) => x !== ".ae")) {
          expect(text, `${path}: ${n}`).toContain(n);
        }
      }
      const en = await flat(zip.get(EN) as Buffer);
      for (const n of IN_PDF) expect(en, n).toContain(n);
      expect(marketingGuideMissing([...zip.keys()])).toEqual([]);
      if (d.ok) {
        const paths = d.delivery.files.map((f) => f.path);
        expect(marketingGuideMissing(paths)).toEqual([]);
        expect(paths.at(-1)).toBe("README.txt");
      }
    }, 60_000);
  it("puts an unknown host's client on \"any other host\" first",
    async () => {
      const { zip } = await delivered({ host: "other",
        hostedWith: "Zed Cloud", hasWebsite: true });
      const en = await flat(zip.get(EN) as Buffer);
      expect(en).toContain("hosted with Zed Cloud. This guide has no "
        + "section of its own");
      expect(en).toContain("You have a website now");
      // every other host is still there
      for (const n of IN_PDF) expect(en, n).toContain(n);
      expect(marketingGuideOrder({ host: "other",
        hostedWith: "Zed Cloud" }).map((p) => p.id)[0]).toBe("any");
    }, 60_000);
  it("is delivered to a client who answered nothing", async () => {
    const { zip } = await delivered();
    const en = await flat(zip.get(EN) as Buffer);
    expect(en).not.toContain("You told us");
    expect(en).not.toContain("Your host Y");
    expect(en).not.toContain("do not have a website yet");
    for (const n of IN_PDF) expect(en, n).toContain(n);
  }, 60_000);
  it("puts the named host first and keeps every other one", () => {
    const first = (a: GuideAnswer) =>
      marketingGuideOrder(a).map((p) => p.id);
    const cases: [GuideAnswer, string[]][] = [
      [{ host: "other", hostedWith: "Netlify" }, ["netlify"]],
      [{ host: "other", hostedWith: "Hostinger " }, ["hostinger"]],
      [{ host: "cloudflare" }, ["cloudflare-pages"]],
      [{ host: "cpanel" }, ["cpanel"]],
      [{ host: "godaddy" }, ["godaddy", "any"]],
      [{ host: "uae-registrar" }, ["ae", "any"]]];
    for (const [a, want] of cases) {
      expect(first(a).slice(0, want.length), JSON.stringify(a))
        .toEqual(want);
      expect([...first(a)].sort()).toEqual([...WANTED].sort());
    }
    expect(first({})).toEqual(first({ host: "other" }));
    expect(marketingGuideHtml("en", { answer: { host: "none-yet" } }))
      .toContain("you have no host yet");
  });
  it("shows the client's words as words, never as markup", () => {
    const html = marketingGuideHtml("en", { answer:
      { hostedWith: "<img src=x> `a`" } });
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img src=x&gt;");
  });
  it("fails for a zip that lacks either language", () => {
    expect(marketingGuideMissing([EN, AR])).toEqual([]);
    expect(marketingGuideMissing([])).toEqual([EN, AR]);
    expect(marketingGuideMissing([EN])).toEqual([AR]);
  });
  it("refuses a site that holds a guide folder of its own", async () => {
    await expect(marketingBuildZip("X", [...SITE, { path:
      "guide/index.html", bytes: Buffer.from("x") }]))
      .rejects.toThrow(/guide/);
  });
  it("is named in the README, and the same files make the same zip",
    async () => {
      const a = await marketingBuildZip("Rimal Cafe", SITE);
      const b = await marketingBuildZip("Rimal Cafe", SITE);
      expect(a.bytes.equals(b.bytes)).toBe(true);
      const readme = (readZipBytes(a.bytes).get("README.txt") as Buffer)
        .toString();
      expect(readme).toContain("guide/: a PDF");
      expect(readme).toMatch(/except the guide folder/);
      expect(readme).not.toContain("index.html:  how");
    }, 60_000);
});

describe("4rx: the words of the guide", () => {
  const html = (arabic: boolean) =>
    ["en", "ar"].map((l) => marketingGuideHtml(l as "en" | "ar",
      { arabic })).join("\n");
  it("each provider section has steps, sources and the date read", () => {
    const en = marketingGuideHtml("en");
    expect(en).toContain(GUIDE_READ_ON);
    for (const p of GUIDE_PAGES) {
      if (p.id === "any" || p.id === "back") continue;
      expect(p.sources.length, p.id).toBeGreaterThan(0);
      for (const u of p.sources) {
        expect(u, p.id).toMatch(/^https:\/\/[^ ]+$/);
        expect(en, p.id).toContain(u.replace(/&/g, "&amp;"));
      }
    }
  });
  it("writes the Arabic guide in Arabic, right to left", () => {
    const ar = marketingGuideHtml("ar", { arabic: true });
    expect(ar.startsWith('<div dir="rtl" lang="ar"')).toBe(true);
    expect(ar).not.toContain('dir="ltr" lang="en" style="display:block;'
      + 'direction:ltr;"><p style="font-size:17px');
    expect(ar).toMatch(LETTERS);
    expect(marketingGuideHtml("en", { arabic: true })).not.toMatch(LETTERS);
  });
  it("keeps an Arabic name's word order inside an English block", () => {
    // the list's heading is held (English); DNS records are shown Arabic
    expect(marketingGuideHtml("ar")).toMatch(/\u2067سجلات DNS\u2069/);
  });
  it("shows English with a notice where the Arabic has no record", () => {
    const ar = marketingGuideHtml("ar", { arabic: false });
    expect(ar).toContain("still being checked");
    expect(ar).not.toMatch(LETTERS);
    expect(ar.startsWith('<div dir="ltr"')).toBe(true);
  });
  it("holds one store group per section, in both languages", () => {
    const groups = marketingClientArabicGroups()
      .filter((g) => g.startsWith("guide-")).sort();
    expect(groups).toEqual(["guide-start", "guide-more", ...WANTED
      .map((i) => `guide-${i}`)].sort());
  });
  it("never says AI, never offers hosting, never claims approval", () => {
    for (const text of [html(false), html(true)]) {
      expect(text).not.toMatch(/\bAI\b|\bA\.I\./);
      expect(text).not.toMatch(/\bwe(?:'ll| will| can| also)? host\b/i);
      expect(text).not.toMatch(/hosted (?:by|on) (?:us|our)/i);
      expect(text).not.toMatch(new RegExp("\\b(?:certified|compliant|"
        + "compliance|approved by|endorsed by|official partner)\\b", "i"));
      expect(text).not.toMatch(/LEDGER|\bgate\b(?! Hills)|operator|artefact/i);
    }
    expect(html(false)).toContain("We do not endorse any provider");
  });
});

describe("4rz, 5ei: we never sell, host or connect", () => {
  const BAD = [
    "\\bwe (?:will |can |also )?(?:sell|register|resell|host)\\b",
    "\\bwe (?:will |can )?(?:help you )?connect (?:it|your)\\b",
    "\\bour (?:own )?(?:web )?(?:hosting|domains?)\\b",
    "\\bbuy (?:it |them )?from us\\b",
    "\\bregistered (?:by|with) us\\b",
    "\\bhosted (?:by|on) (?:us|our)\\b",
    "\\b(?:free|included|includes?) (?:web )?hosting\\b",
    "\\bwe manage your (?:domain|hosting)\\b"]
    .map((r) => new RegExp(r, "i"));
  const AR_BAD = new RegExp("(?<!لا )نستضيف|استضافتنا|نسجّل لك|"
    + "اشترِ منا|نبيع لك|سنربطه");
  const text = (l: "en" | "ar", arabic: boolean) =>
    marketingGuideHtml(l, { arabic }).replace(/<[^>]+>/g, " ");
  it("says plainly that the client buys their own", () => {
    expect(text("en", false)).toContain("We do not sell, register or "
      + "resell domain names, and we do not host websites");
    expect(text("en", false)).toContain("You do the connecting "
      + "yourself");
    expect(text("ar", true)).toContain("نحن لا نبيع أسماء النطاقات");
  });
  it("has no wording that offers domains, hosting or a connection", () => {
    for (const arabic of [false, true]) {
      for (const l of ["en", "ar"] as const) {
        for (const re of BAD) {
          expect(text(l, arabic), String(re)).not.toMatch(re);
        }
        expect(text(l, arabic)).not.toMatch(AR_BAD);
      }
    }
  });
  it("the check catches planted wording", () => {
    for (const bad of ["we register your domain", "Buy from us",
      "our hosting plan", "we can host it", "free hosting",
      "we will help you connect it"]) {
      expect(BAD.some((re) => re.test(bad)), bad).toBe(true);
    }
    expect(BAD.some((re) => re.test("we do not host websites")))
      .toBe(false);
  });
});
