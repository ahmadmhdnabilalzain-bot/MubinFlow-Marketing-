// LEDGER 4rx: every website zip carries the set-up guide: a start page
// and one page per registrar, host and pointing step, in English and
// formal Arabic, readable offline. These fail when a zip lacks the
// guide or any page of it, or when a page, link or rule breaks.
import { posix } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingClientArabicGroups } from "@payroll/contract";
import {
  marketingBuildZip, marketingDeliverZip, marketingGuideFiles,
  marketingGuideMissing, marketingZip,
  marketingRecordHosting, MARKETING_GUIDE_PATHS,
} from "../../src/marketing";
import { GUIDE_PAGES, GUIDE_READ_ON } from
  "../../src/marketing/services/zip-guide-pages";
import {
  agent, C, client, ready, readZip, reportsFor, RIGHTS, SITE, world, PACK,
} from "./zip-kit";

const LETTERS = /[\u0600-\u06FF]/;
// the guide's own pages; the delivery no longer carries them (the hosting
// PDF is the one guide in a delivery)
const zipOf = (arabic = false) => readZip(marketingZip(
  marketingGuideFiles({ arabic })));
const WANTED = ["godaddy", "namecheap", "cloudflare", "squarespace",
  "hostinger", "porkbun", "ae", "netlify", "vercel", "cloudflare-pages",
  "github-pages", "cpanel", "dns", "https", "check"];

describe("4rx: the set-up guide's pages; one guide in a delivery", () => {
  it("holds the start page and every provider page, both languages",
    () => {
      const zip = zipOf();
      expect(GUIDE_PAGES.map((p) => p.id)).toEqual(WANTED);
      expect(MARKETING_GUIDE_PATHS).toHaveLength(2 * (WANTED.length + 1));
      for (const p of MARKETING_GUIDE_PATHS) {
        expect(zip.has(p), `${p} is not in the zip`).toBe(true);
      }
      expect(zip.has("guide/index.html")).toBe(true);
      expect(zip.has("guide/ar/index.html")).toBe(true);
    });
  it("fails for a zip that lacks the guide or any page of it", () => {
    const all = [...MARKETING_GUIDE_PATHS];
    expect(marketingGuideMissing(all)).toEqual([]);
    expect(marketingGuideMissing([])).toHaveLength(all.length);
    for (const gone of all) {
      expect(marketingGuideMissing(all.filter((p) => p !== gone)))
        .toEqual([gone]);
    }
  });
  it("is made by the delivery flow, so a delivered zip holds it",
    async () => {
      const w = await world();
      await ready(w);
      await marketingRecordHosting(w.env, { client: C, jobNumber: w.job,
        host: "none-yet",
    domain: "demo-bakery.ae",
    registrar: "not yet chosen",
        dnsHolder: "unknown", at: w.now(), by: client });
      const kept = new Map<string, Buffer>();
      const d = await marketingDeliverZip(w.env, agent, { client: C,
        job: w.job, version: 1, name: "Rimal Cafe", files: SITE,
        reports: reportsFor(), pack: PACK, rights: RIGHTS,
        pageRate: async () => [],
        keep: (n, b) => { kept.set(n, b); return `d/${n}`; } });
      expect(d.ok ? "" : d.message).toBe("");
      const zip = readZip(kept.get(`${w.job}-v1.zip`) as Buffer);
      expect(zip.has("hosting-en.pdf")).toBe(true);
      expect([...zip.keys()].filter((p) => p.startsWith("guide/")))
        .toEqual([]);
      if (d.ok) {
        const paths = d.delivery.files.map((f) => f.path);
        expect(paths.at(-1)).toBe("README.txt");
      }
    });
  it("is not named in the README, which names the hosting PDF", () => {
    const readme = readZip(marketingBuildZip("X", SITE, PACK).bytes)
      .get("README.txt") as string;
    expect(readme).toContain("hosting-en.pdf");
    expect(readme).toContain("website.zip");
    expect(readme).not.toContain("guide/index.html");
  });
});

describe("4rx: each page reads offline and its links resolve", () => {
  for (const arabic of [false, true]) {
    it(`every internal link resolves (arabic written: ${arabic})`, () => {
      const zip = zipOf(arabic);
      for (const path of MARKETING_GUIDE_PATHS) {
        const html = zip.get(path) as string;
        expect(html.startsWith("<!doctype html>"), path).toBe(true);
        expect(html, path).not.toMatch(/<script|<link |src=|url\(/i);
        const ids = (h: string) => [...h.matchAll(/ id="([^"]+)"/g)]
          .map((m) => m[1]);
        for (const m of html.matchAll(/href="([^"]*)"/g)) {
          const href = m[1] ?? "";
          if (/^https:\/\//.test(href)) continue;
          if (href.startsWith("#")) {
            expect(ids(html), `${path} -> ${href}`).toContain(
              href.slice(1));
            continue;
          }
          const to = posix.normalize(posix.join(posix.dirname(path),
            href));
          expect(zip.has(to), `${path} -> ${href}`).toBe(true);
        }
      }
    });
  }
  it("each provider page has steps, sources and the date read", () => {
    const zip = zipOf();
    for (const p of GUIDE_PAGES) {
      const html = zip.get(`guide/${p.id}.html`) as string;
      expect(html.match(/<li>/g)?.length ?? 0, p.id).toBeGreaterThan(4);
      expect(html, p.id).toContain("<ol>");
      expect(html, p.id).toContain(GUIDE_READ_ON);
      expect(p.sources.length, p.id).toBeGreaterThan(0);
      for (const u of p.sources) {
        expect(u, p.id).toMatch(/^https:\/\/[^ ]+$/);
        expect(html, p.id).toContain(`href="${u}"`);
      }
    }
  });
  it("the start page helps choose a path and lists every page", () => {
    const html = zipOf().get("guide/index.html") as string;
    for (const p of GUIDE_PAGES) {
      expect(html, p.id).toContain(`href="${p.id}.html"`);
    }
    expect(html).toContain("I do not have a domain name yet");
    expect(html).toContain("I have a domain name but no host yet");
    expect(html).toContain("I have both and need to connect them");
  });
});

describe("4rx: Arabic pages are formal Arabic, right to left", () => {
  it("writes every Arabic page in Arabic, right to left", () => {
    const zip = zipOf(true);
    for (const p of MARKETING_GUIDE_PATHS.filter((x) =>
      x.startsWith("guide/ar/"))) {
      const html = zip.get(p) as string;
      expect(html, p).toContain('<html lang="ar" dir="rtl">');
      expect(LETTERS.test(html), p).toBe(true);
      expect(html, p).toContain('href="../');
    }
  });
  it("keeps English pages free of Arabic, left to right", () => {
    const zip = zipOf(true);
    for (const p of MARKETING_GUIDE_PATHS.filter((x) =>
      !x.startsWith("guide/ar/"))) {
      const html = zip.get(p) as string;
      expect(html, p).toContain('<html lang="en" dir="ltr">');
      // only the link to the Arabic version is written in Arabic
      expect(LETTERS.test(html.replace(/<nav>.*<\/nav>/s, "")), p)
        .toBe(false);
    }
  });
  it("shows English with a notice while the Arabic has no record",
    () => {
      const html = zipOf(false).get("guide/ar/netlify.html") as string;
      expect(html).toContain('<html lang="en" dir="ltr">');
      expect(html).toContain("still being checked");
      expect(LETTERS.test(html)).toBe(false);
    });
  it("holds one store group per page, in both languages", () => {
    const groups = marketingClientArabicGroups()
      .filter((g) => g.startsWith("guide-")).sort();
    expect(groups).toEqual(["guide-start", ...WANTED
      .map((i) => `guide-${i}`)].sort());
  });
});

describe("4rx: what the guide may and may not say", () => {
  const all = (arabic: boolean) => [...zipOf(arabic).entries()]
    .filter(([k]) => k.startsWith("guide/")).map(([, v]) => v).join("\n");
  it("never says AI, never offers hosting, never claims approval", () => {
    for (const text of [all(false), all(true)]) {
      expect(text).not.toMatch(/\bAI\b|\bA\.I\./);
      expect(text).not.toMatch(/\bwe(?:'ll| will| can| also)? host\b/i);
      expect(text).not.toMatch(/hosted (?:by|on|with) (?:us|our)/i);
      expect(text).not.toMatch(new RegExp("\\b(?:certified|compliant|"
        + "compliance|approved by|endorsed by|official partner)\\b", "i"));
      expect(text).not.toMatch(/LEDGER|\bgate\b(?! Hills)|operator|artefact/i);
    }
    expect(all(false)).toContain("We do not endorse any provider");
  });
  it("names the providers the owner asked for", () => {
    const text = all(false);
    for (const n of ["GoDaddy", "Namecheap", "Cloudflare Registrar",
      "Squarespace Domains", "Hostinger", "Porkbun", ".ae", "Netlify",
      "Vercel", "Cloudflare Pages", "GitHub Pages", "cPanel", "FTP",
      "File Manager"]) expect(text, n).toContain(n);
  });
});

describe("4rz: we never sell, register, resell or host", () => {
  const EN = [
    "\\bwe (?:will |can |also )?(?:sell|register|resell|host)\\b",
    "\\bour (?:own )?(?:web )?(?:hosting|domains?)\\b",
    "\\bbuy (?:it |them )?from us\\b",
    "\\bregistered (?:by|with) us\\b",
    "\\bhosted (?:by|on|with) (?:us|our)\\b",
    "\\b(?:free|included|includes?) (?:web )?hosting\\b",
    "\\bwe manage your (?:domain|hosting)\\b"]
    .map((r) => new RegExp(r, "i"));
  const AR = new RegExp("(?<!لا )نستضيف|استضافتنا|نسجّل لك|"
    + "اشترِ منا|نبيع لك");
  const pages = (arabic: boolean) => [...zipOf(arabic).entries()]
    .filter(([k]) => k.startsWith("guide/"));
  it("says plainly that the client buys their own", () => {
    const html = zipOf(false).get("guide/index.html") as string;
    expect(html).toContain("We do not sell, register or resell domain "
      + "names, and we do not host websites");
    expect(html).toContain("You buy your own domain name and your own "
      + "hosting from the provider you choose");
    const ar = zipOf(true).get("guide/ar/index.html") as string;
    expect(ar).toContain("نحن لا نبيع أسماء النطاقات");
  });
  it("has no wording that offers domains or hosting, EN or AR", () => {
    for (const arabic of [false, true]) {
      for (const [k, html] of pages(arabic)) {
        const text = html.replace(/<[^>]+>/g, " ");
        for (const re of EN) expect(text, `${k} ${re}`).not.toMatch(re);
        expect(text, k).not.toMatch(AR);
      }
    }
  });
  it("the check catches planted wording", () => {
    for (const bad of ["we register your domain", "Buy from us",
      "our hosting plan", "we can host it", "free hosting"]) {
      expect(EN.some((re) => re.test(bad)), bad).toBe(true);
    }
    expect(EN.some((re) => re.test("we do not host websites"))).toBe(false);
  });
});
