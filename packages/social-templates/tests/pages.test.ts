// What a page is made of, tested without a browser: families, picks,
// colour, copy limits, the plan of a set, the logo and the network.
import { describe, expect, it } from "vitest";
import { contrast } from "@payroll/marketing-brand-kit";
import { FAMILIES, familiesOf } from "../src/families";
import { pageOf } from "../src/page";
import { pickFamily } from "../src/pick";
import { slidesOf, type SetPlan } from "../src/set";
import { tokensOf } from "../src/colour";
import { MARKETING_ROLES, MARKETING_SECTORS, MARKETING_LIMITS,
  type SlideInput } from "../src/types";
import { AR, BRAND, EN, input, PALE } from "./kit";

describe("families (4nt: several distinct looks per sector)", () => {
  it("has at least three families in every sector, each id once", () => {
    for (const s of MARKETING_SECTORS) {
      expect(FAMILIES.filter((f) => f.sector === s).length, s)
        .toBeGreaterThanOrEqual(3);
    }
    const ids = FAMILIES.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("draws every role in every family", () => {
    for (const f of FAMILIES) {
      for (const r of MARKETING_ROLES) {
        expect(f.html[r].length, `${f.id} ${r}`).toBeGreaterThan(80);
        expect(f.boxes[r].max).toBeGreaterThan(f.boxes[r].min);
      }
    }
  });

  it("gives each family its own layout, not a recolour", () => {
    const seen = new Map<string, string>();
    for (const f of FAMILIES) {
      for (const r of MARKETING_ROLES) {
        const skeleton = f.html[r].replace(/\{[^}]*\}/g, "")
          .replace(/\s+/g, "");
        const dup = seen.get(skeleton);
        expect(dup, `${f.id}/${r} repeats ${dup}`).toBeUndefined();
        seen.set(skeleton, `${f.id}/${r}`);
      }
    }
    for (const s of MARKETING_SECTORS) {
      const fs = FAMILIES.filter((f) => f.sector === s);
      expect(new Set(fs.map((f) => f.css)).size).toBe(fs.length);
      expect(new Set(fs.map((f) => f.latin + f.look)).size)
        .toBe(fs.length);
    }
  });
});

describe("a layout holds no words of its own", () => {
  it("shows only the client's copy, so Arabic never meets English", () => {
    for (const f of FAMILIES) for (const r of MARKETING_ROLES) {
      const words = f.html[r].replace(/<[^>]*>/g, " ").replace(/\{[^}]*\}/g,
        " ").replace(/&\w+;/g, " ").match(/[A-Za-z\u0600-\u06FF]+/g);
      expect(words, `${f.id}/${r}`).toBeNull();
    }
  });
});

describe("a layout never drops what the client said that matters", () => {
  it("carries the headline everywhere and the call to action at the end",
    () => {
      for (const f of FAMILIES) {
        for (const r of MARKETING_ROLES) {
          expect(f.html[r], `${f.id}/${r}`).toContain("{headline}");
        }
        expect(f.html.closing, f.id).toContain("{cta}");
        expect(f.html.closing, f.id).toContain("{handle}");
      }
    });
});

describe("picking a family for a client", () => {
  it("is stable for one client", () => {
    for (const s of MARKETING_SECTORS) {
      if (!familiesOf(s).length) continue;
      expect(pickFamily(s, "client-7").id).toBe(pickFamily(s, "client-7").id);
    }
  });
  it("never repeats a taken family while one is free", () => {
    for (const s of MARKETING_SECTORS) {
      const all = familiesOf(s).map((f) => f.id);
      const taken: string[] = [];
      for (let i = 0; i < all.length; i++) {
        const id = pickFamily(s, `c${i}`, taken).id;
        expect(taken).not.toContain(id);
        taken.push(id);
      }
      expect(new Set(taken).size).toBe(all.length);
    }
  });
});

describe("colour (text always reads)", () => {
  const palettes = [BRAND.colours, PALE.colours,
    { ground: "#0B1F3A", ink: "#E8EEF7", accent: "#1E6FD9" },
    { ground: "#FFFFFF", ink: "#FFFFFF", accent: "#FFFFFF" },
    { ground: "#7A7A7A", ink: "#808080", accent: "#777777" }];
  it("clears 4.5:1 for ink and accent-ink, 3:1 for accent text", () => {
    for (const c of palettes) {
      const t = tokensOf({ name: "x", colours: c });
      expect(contrast(t.i, t.g), JSON.stringify(c)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.ai, t.a), JSON.stringify(c))
        .toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.as, t.g), JSON.stringify(c)).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("copy and brand are checked at the door", () => {
  const bad = (copy: Partial<typeof EN>, lang: "en" | "ar" = "en") =>
    () => pageOf(input({ lang, copy: { ...EN, ...copy } }));
  it("refuses a headline over the limit, naming it", () => {
    const n = MARKETING_LIMITS.headline + 1;
    expect(bad({ headline: "a".repeat(n) })).toThrow(/headline is 71/);
    expect(bad({ cta: "a".repeat(25) })).toThrow(/cta is 25/);
  });
  it("refuses an empty headline and the wrong language", () => {
    expect(bad({ headline: "  " })).toThrow(/headline is empty/);
    expect(bad({ headline: AR.headline })).toThrow(/not in English/);
    expect(bad({ headline: EN.headline }, "ar")).toThrow(/not in Arabic/);
  });
  it("refuses a colour that is not hex and a logo with script", () => {
    const b = { ...BRAND, colours: { ...BRAND.colours, accent: "red" } };
    expect(() => pageOf(input({ brand: b }))).toThrow(/accent is not a hex/);
    const l = { ...BRAND, logoSvg: "<svg><script>x()</script></svg>" };
    expect(() => pageOf(input({ brand: l }))).toThrow(/script/);
    const svg = '<svg viewBox="0 0 4 4"><path d="M0 0h4v4H0z"/></svg>';
    const ok = { ...BRAND, logoSvg: svg };
    expect(pageOf(input({ brand: ok }))).toContain('class="logo"');
  });
});

describe("a page reaches for nothing outside itself", () => {
  it("holds no web address but the SVG namespace", () => {
    for (const f of FAMILIES) {
      const html = pageOf(input({ family: f.id, role: "cover" }));
      const web = html.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, "")
        .match(/https?:\/\//g);
      expect(web, f.id).toBeNull();
      expect(html).toContain("@font-face");
    }
  });
});

describe("Arabic pages", () => {
  it("run right to left, with an Arabic face first and no tracking", () => {
    for (const f of FAMILIES) {
      const html = pageOf(input({ family: f.id, lang: "ar", copy: AR,
        role: "closing" }));
      expect(html).toContain('dir="rtl"');
      expect(html).toContain('lang="ar"');
      expect(html).toMatch(/--fd:"Noto (Kufi|Sans) Arabic"/);
      expect(html).toContain("[dir=rtl] *{letter-spacing:0!important");
      expect(html).toContain("<bdi dir=\"ltr\">@majlis.tea</bdi>");
    }
  });
});

describe("one digit system per slide", () => {
  it("sets every digit of an Arabic slide in Arabic-Indic", () => {
    const copy = { ...AR, headline: "تسليم خلال 14 شهراً",
      stat: "14 شهراً", body: "الطابق 2 من 3" };
    for (const f of FAMILIES) for (const role of MARKETING_ROLES) {
      const html = pageOf(input({ family: f.id, lang: "ar", copy, role,
        index: 2, total: 4 }));
      const text = html.slice(html.indexOf("<body")).replace(
        /<bdi dir="ltr">@[^<]*<\/bdi>/g, "").replace(/<[^>]*>/g, " ");
      expect(text.match(/[0-9]/g), `${f.id}/${role}`).toBeNull();
    }
  });
  it("leaves an English slide's digits alone", () => {
    expect(pageOf(input({ family: "crumb", copy: EN })))
      .toContain("AED 49");
  });
});

describe("the plan of a set", () => {
  const slide = (i: number) => ({ copy: { ...EN, headline: `Slide ${i}` } });
  const plan = (o: Partial<SetPlan>): SetPlan => ({ kind: "carousel",
    shape: "4:5", lang: "en", brand: BRAND, family: "hearth",
    slides: [slide(1), slide(2), slide(3), slide(4)], ...o });
  it("gives a carousel a cover, inner slides and a closing slide", () => {
    const roles = slidesOf(plan({})).map((s: SlideInput) => s.role);
    expect(roles).toEqual(["cover", "inner", "inner", "closing"]);
  });
  it("makes a story three 9:16 frames and a post one slide", () => {
    const s = slidesOf(plan({ kind: "story", shape: "9:16",
      slides: [slide(1), slide(2), slide(3)] }));
    expect(s.map((x) => x.role)).toEqual(["story", "story", "story"]);
    expect(slidesOf(plan({ kind: "post", slides: [slide(1)] }))[0]!.role)
      .toBe("post");
  });
  it("refuses a wrong size or count", () => {
    expect(() => slidesOf(plan({ kind: "story" }))).toThrow(/9:16/);
    expect(() => slidesOf(plan({ shape: "9:16" }))).toThrow(/1:1 or 4:5/);
    expect(() => slidesOf(plan({ slides: [slide(1)] }))).toThrow(/2 to 10/);
    expect(() => slidesOf(plan({ kind: "story", shape: "9:16",
      slides: [slide(1)] }))).toThrow(/3 frames/);
    expect(() => slidesOf(plan({ kind: "post" }))).toThrow(/one slide/);
  });
});
