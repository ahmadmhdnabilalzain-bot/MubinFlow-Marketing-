// An order's line by its service: an Arabic reader reads the service's
// Arabic name, and every search order shows the five parts, in both
// languages (LEDGER 4lg). Matched by the service's id, never its words.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

const at = vi.hoisted(() => ({ lang: "en" }));
vi.mock("next-intl/server", () => ({
  getLocale: async () => at.lang,
  getTranslations: async () => (k: string) =>
    (at.lang === "ar" ? ar : en).me.money[k as "total"],
}));
vi.mock("../src/components/client/seo-geo-note", () => ({
  SeoGeoNote: (p: { service?: string }) => <i data-note={p.service} />,
}));

import { PricedLines } from "../src/components/client/priced";
import { lineWords, serviceChat } from "../src/lib/service-chats";

const PARTS = ["seo", "geo", "aeo", "aio", "sxo"] as const;
const WORDS = "Your search-optimisation, full price";

describe.each(["en", "ar"] as const)("a search order, %s", (lang) => {
  it("names the line in the reader's language", async () => {
    at.lang = lang;
    const out = renderToStaticMarkup(await PricedLines({ s: {
      service: "search-optimisation", netFils: 100, grossFils: 100,
      lines: [{ kind: "service", description: WORDS, quantity: 1,
        unitFils: 100, netFils: 100 }] } }));
    const name = serviceChat("search-optimisation")!.name.ar;
    expect(out).toContain(lang === "ar" ? name : WORDS);
    if (lang === "ar") expect(out).not.toContain(WORDS);
    expect(out).toContain('data-note="search-optimisation"');
  });
  it("explains all five parts", async () => {
    at.lang = lang;
    const { SeoGeoNote } = await vi.importActual<
      typeof import("../src/components/client/seo-geo-note")>(
      "../src/components/client/seo-geo-note");
    const out = renderToStaticMarkup(
      (await SeoGeoNote({ service: "search-optimisation" }))!);
    const m = (lang === "ar" ? ar : en).me.money;
    for (const p of PARTS) expect(out).toContain(m[`${p}Note`]
      .replaceAll("'", "&#x27;"));
    expect(await SeoGeoNote({ service: "website" })).toBeNull();
    expect(await SeoGeoNote({})).toBeNull();
  });
});

describe("a line with no service on record", () => {
  it("is shown as written", () => {
    expect(lineWords(undefined, WORDS, "ar")).toBe(WORDS);
  });
});
