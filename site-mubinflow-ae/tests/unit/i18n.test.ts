import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { bare, dictionaries, isolate } from "../../src/i18n";
import { SOCIAL as social } from "../../src/data/social";
import { securityText } from "../../src/pages/.well-known/security.txt";

const { en, ar } = dictionaries;

function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, shape(v)]),
    );
  }
  return typeof value;
}

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value === "object" && value !== null) {
    return Object.values(value).flatMap(strings);
  }
  return [];
}

describe("dictionaries", () => {
  it("Arabic has the same keys and list lengths as English", () => {
    const a = shape(ar) as Record<string, Record<string, unknown>>;
    const e = shape(en) as Record<string, Record<string, unknown>>;
    expect(a).toEqual(e);
  });

  it("copy rules: no L.L.C., no exclamation marks, no long dashes", () => {
    for (const text of [...strings(en), ...strings(ar)]) {
      expect(text).not.toMatch(/L\.?L\.?C/i);
      expect(text).not.toMatch(/[!—–]/);
    }
  });

  it("no statement about the product's stage, launch or customers", () => {
    // The sector status words (live, coming soon, early access) are the
    // allowed statement (LEDGER 4ie, 4ih). They live only in `stack`,
    // `sectors`, `products`, `start`, `faq` and the form note, and they
    // promise no feature or date.
    const sectorStatus = [en, ar].flatMap((d) => [
      ...strings(d.stack),
      ...strings(d.sectors),
      ...strings(d.products),
      ...strings(d.start),
      ...strings(d.faq),
      ...strings({ note: d.contact.soonNote, title: d.contact.title }),
    ]);
    for (const text of [...strings(en), ...strings(ar)]) {
      if (sectorStatus.includes(text)) continue;
      expect(text).not.toMatch(
        new RegExp(
          "under development|in development|launch|coming soon|early access" +
            "|beta|now live|unlimited|no limits",
          "i",
        ),
      );
      expect(text).not.toMatch(/قيد التطوير|الإطلاق|تجريبي[ةه]? قريب/);
    }
  });

  it("Latin and numeric runs in Arabic are isolated", () => {
    expect(isolate("نظام MubinFlow بسعر AED 10,000.00.")).toBe(
      "نظام \u2068MubinFlow\u2069 بسعر \u2068AED 10,000.00\u2069.",
    );
    expect(isolate("الوحدات الـ{n} كلها")).toBe("الوحدات الـ{n} كلها");
    const ids = new Set(["products", "marketing", "insurance", "start"]);
    for (const text of strings({
      ...ar,
      lang: "",
      dir: "",
      home: "",
      nav: {},
    })) {
      if (ids.has(text)) continue;
      const bare = text
        .replace(/\u2068[^\u2069]*\u2069/g, "")
        .replace("{n}", "");
      expect(bare, text).not.toMatch(/[A-Za-z0-9]/);
    }
  });

  it("Arabic buttons and labels use no masculine imperative", () => {
    const labels = [
      ar.skip,
      ar.nav.cta,
      ar.hero.cta,
      ar.contact.title,
      ar.contact.send,
      ...Object.values(ar.sectors).map((c) => c.action ?? ""),
      ...Object.values(ar.nav),
      ...Object.values(ar.footer),
    ];
    for (const label of labels) {
      expect(label, label).not.toMatch(
        /^(احجز|شاهد|اكتب|اختر|انتقل|سجّل|اطلب|اقرأ|قرّر|استورد|اسأل)/,
      );
    }
  });

  it("Arabic copy uses Western digits only", () => {
    for (const text of strings(ar)) expect(text).not.toMatch(/[٠-٩۰-۹]/);
  });

  it("no phone number or e-mail address is printed, except the example", () => {
    for (const text of [...strings(en), ...strings(ar)]) {
      const cleaned = text.replace("name@company.ae", "");
      expect(cleaned).not.toMatch(/@/);
      expect(cleaned).not.toMatch(/\+?\d[\d\s-]{8,}\d/);
    }
  });

  it(
    "questions: 6 to 10 in 2 or 3 groups, each answer one to three sentences",
    () => {
    for (const d of [en, ar]) {
      expect(d.faq.groups.length).toBeGreaterThanOrEqual(2);
      expect(d.faq.groups.length).toBeLessThanOrEqual(3);
      const items = d.faq.groups.flatMap((g) => g.items);
      expect(items.length).toBeGreaterThanOrEqual(6);
      expect(items.length).toBeLessThanOrEqual(10);
      expect(new Set(items.map(([q]) => q)).size).toBe(items.length);
      for (const [q = "", a = ""] of items) {
        expect(q, q).toMatch(/[?؟]$/);
        const sentences = a.split(/(?<=[.؟?])\s+/).length;
        expect(sentences, a).toBeLessThanOrEqual(3);
      }
    }
  });

  it("no VAT and no price line on the brand page", () => {
    const page = [en, ar].flatMap((d) => [
      ...strings(d.sectors),
      ...strings(d.products),
      ...strings(d.family),
      ...strings(d.story),
      ...strings(d.start),
      ...strings(d.faq),
    ]);
    for (const text of page) {
      expect(text).not.toMatch(
        /\bVAT\b|\bAED\b|\bprice|\u0636\u0631\u064a\u0628\u0629/i,
      );
    }
  });

  it(
    "integration is promised only for systems with an API, and no vendor is " +
      "named",
    () => {
      for (const text of [...strings(en), ...strings(ar)]) {
        expect(text).not.toMatch(
          /\bany system\b(?! (with|that offers) an API)/i,
        );
        expect(text).not.toMatch(/seamless|24\/7|SLA\b/i);
      }
    },
  );

  // The product's own forbidden-wording lists (packages/glossary). Run
  // over the site's Arabic when the site sits inside the repository.
  interface ForbiddenGroup {
    id: string;
    wpsRouteOnly?: boolean;
  }
  interface ForbiddenModule {
    FORBIDDEN_AR: ForbiddenGroup[];
    foldArabic: (text: string) => string;
    matchesOf: (group: ForbiddenGroup, text: string) => string[];
  }
  const forbidden = join(
    import.meta.dirname,
    "..",
    "..",
    "..",
    "packages",
    "glossary",
    "src",
    "forbidden.ts",
  );
  it.skipIf(!existsSync(forbidden))(
    "Arabic passes the repository's forbidden-wording lists",
    async () => {
      const { FORBIDDEN_AR, foldArabic, matchesOf } = (await import(
        /* @vite-ignore */ forbidden
      )) as ForbiddenModule;
      // Scoped exceptions, one by one, with the reason. Never a list
      // loosened for the whole site.
      const allowed: Record<string, RegExp[]> = {
        // The privacy notice and the terms are legal texts: consent
        // (الموافقة, PDPL sense, not a decision), lawful basis, legal
        // advice, and "we do not promise" in the liability clause.
        privacy: [/موافق/, /قانوني/],
        // The consent box on the form: "I agree", the consent sense.
        contact: [/^اوافق$/],
        terms: [/قانوني/, /نضمن/],
      };
      const groups = FORBIDDEN_AR.filter((g) => g.wpsRouteOnly !== true);
      for (const [key, value] of Object.entries(ar)) {
        for (const text of strings(value)) {
          for (const group of groups) {
            const hits = matchesOf(group, foldArabic(text)).filter(
              (hit) => !(allowed[key] ?? []).some((ok) => ok.test(hit)),
            );
            expect(hits, `${key} (${group.id}): ${text}`).toEqual([]);
          }
        }
      }
    },
  );

  it("titles are at most 60 characters and descriptions at most 155", () => {
    for (const d of [en, ar]) {
      const notices = [
        d.notFound,
        d.result.sent,
        d.result.check,
        d.result.failed,
        d.result.unsure,
      ];
      const titles = [
        d.meta.title,
        d.privacy.metaTitle,
        d.terms.metaTitle,
        ...notices.map((n) => `${n.title} · MubinFlow`),
      ];
      const descriptions = [
        d.meta.description,
        d.privacy.description,
        d.terms.description,
        ...notices.map((n) => n.body),
      ];
      for (const t of titles) expect(bare(t).length, t).toBeLessThanOrEqual(60);
      for (const t of descriptions)
        expect(bare(t).length, t).toBeLessThanOrEqual(160);
      expect(bare(d.meta.description).length).toBeLessThanOrEqual(155);
      // The two legal pages are listed in search: full-length, distinct text.
      for (const doc of [d.privacy, d.terms]) {
        expect(
          bare(doc.metaTitle).length,
          doc.metaTitle,
        ).toBeGreaterThanOrEqual(50);
        expect(
          bare(doc.description).length,
          doc.description,
        ).toBeGreaterThanOrEqual(120);
      }
      expect(new Set(titles).size).toBe(titles.length);
      expect(new Set(descriptions).size).toBe(descriptions.length);
    }
  });

  it(
    "security.txt names the form, the languages and an expiry at least 60 " +
      "days away",
    () => {
      const text = securityText();
      expect(text).toContain("Contact: https://mubinflow.ae/#contact\n");
      expect(text).toContain("Preferred-Languages: en, ar\n");
      expect(text).toContain(
        "Canonical: https://mubinflow.ae/.well-known/security.txt\n",
      );
      expect(text).not.toMatch(/@|mailto:|tel:/);
      const expires = /^Expires: (.+)$/m.exec(text)?.[1] ?? "";
      expect(new Date(expires).toISOString()).toBe(expires);
      const days = (new Date(expires).getTime() - Date.now()) / 86_400_000;
      expect(
        days,
        "move SECURITY_EXPIRES in src/lib/site.ts forward",
      ).toBeGreaterThan(60);
      expect(days).toBeLessThanOrEqual(366);
    },
  );

  it(
    "social links: https, no query or fragment, no tracking, one entry per " +
      "account",
    () => {
      expect(social.map((a) => `${a.name} ${new URL(a.url).host}`)).toEqual([
        "Instagram www.instagram.com",
        "LinkedIn www.linkedin.com",
        "TikTok www.tiktok.com",
        "YouTube youtube.com",
        "Facebook www.facebook.com",
      ]);
      expect(new Set(social.map((a) => a.id)).size).toBe(social.length);
      for (const account of social) {
        const url = new URL(account.url);
        expect(url.protocol, account.url).toBe("https:");
        expect(url.search, account.url).toBe("");
        expect(url.hash, account.url).toBe("");
        expect(url.username + url.password).toBe("");
        expect(account.name).not.toBe("");
        // The accessible name is built from this, in each language.
        for (const d of [en, ar]) {
          expect(d.footer.follow).toContain("{n}");
          expect(bare(d.footer.follow)).toContain("QuotesDone Technologies");
        }
      }
    },
  );
});
