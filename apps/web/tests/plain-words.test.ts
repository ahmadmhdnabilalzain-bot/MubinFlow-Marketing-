// What a person sees must be words, not internals: line names, group
// labels, waiting entries, money, contrast and the phone bar.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { askLabel } from "../src/lib/ask-label";
import { aed } from "../src/lib/format";
import { lineName } from "../src/lib/line-name";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

const WEB = join(import.meta.dirname, "..");
const read = (p: string) => readFileSync(join(WEB, p), "utf8");

describe("plan line names", () => {
  it("reads a piece line into parts", () => {
    expect(lineName("picture post on instagram")).toEqual({
      kind: "piece", present: "picture post", platform: "instagram",
      seconds: null });
    expect(lineName("reel on tiktok, 15 seconds")).toMatchObject({
      present: "reel", platform: "tiktok", seconds: 15 });
  });
  it("knows boosting and the study, and leaves a service as written", () => {
    expect(lineName("Boosting of published pieces").kind).toBe("boosting");
    expect(lineName("Study of your business and its recommendation").kind)
      .toBe("study");
    expect(lineName("SEO and GEO").kind).toBe("seo-geo");
    expect(lineName("Monthly site care").kind).toBe("plain");
  });
  it("has every present and platform worded in both languages", () => {
    for (const m of [en, ar]) {
      for (const p of ["picture post", "carousel post", "reel",
        "short film", "story", "creator-style film"]) {
        expect(m.me.money.line.present).toHaveProperty([p]);
      }
    }
  });
});

describe("question groups", () => {
  const src = read("../../packages/contract/src/"
    + "marketing-art-client-brief.ts");
  const groups = /group: z\.enum\(\[([^\]]+)\]/.exec(src)?.[1]
    ?.match(/"([a-z-]+)"/g)?.map((g) => g.slice(1, -1)) ?? [];
  it("finds the five groups of the brief", () => {
    expect(groups.length).toBe(5);
  });
  it("words every group in both languages", () => {
    for (const g of groups) {
      expect(en.me.questions.groups, g).toHaveProperty([g]);
      expect(ar.me.questions.groups, g).toHaveProperty([g]);
    }
  });
});

describe("waiting entries", () => {
  it("names a document and hides queue words", () => {
    expect(askLabel({ kind: "document", what: "client-brief v2" }))
      .toEqual({ kind: "document", artifact: "client-brief", version: 2 });
    expect(askLabel({ kind: "action", what: "client-approve" }))
      .toEqual({ kind: "approval" });
    expect(askLabel({ kind: "blocked-task", what: "copywriter" }))
      .toEqual({ kind: "work" });
  });
});

describe("checkout", () => {
  const page = read("src/app/checkout/[client]/page.tsx");
  it("never falls back to the client's id", () => {
    expect(page).not.toMatch(/business \?\? client/);
    expect(page).toContain("titleNoName");
  });
  it("carries no scripted-payments note", () => {
    expect(JSON.stringify(en.signup.checkout.provider))
      .not.toMatch(/[Ss]cripted/);
    expect(JSON.stringify(ar.signup.checkout.provider))
      .not.toMatch(/Scripted/);
  });
});

describe("the dirham", () => {
  it("is AED and the figure, with no dotted abbreviation", () => {
    expect(aed("en", 1250)).toBe("AED 1,250.00");
    const a = aed("ar", 1250);
    expect(a.startsWith("AED ")).toBe(true);
    expect(a).not.toMatch(/د\.إ|\.‏?$/);
  });
});

describe("muted text", () => {
  const css = read("src/app/globals.css");
  const hex = (n: string) =>
    new RegExp(`--color-${n}:\\s*(#[0-9a-f]{6})`, "i").exec(css)?.[1] ?? "";
  const lum = (h: string) => {
    const [r, g, b] = [1, 3, 5].map((i) =>
      parseInt(h.slice(i, i + 2), 16) / 255)
      .map((c) => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * (r as number) + 0.7152 * (g as number)
      + 0.0722 * (b as number);
  };
  const ratio = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return ((x as number) + 0.05) / ((y as number) + 0.05);
  };
  for (const text of ["ink-2", "ink-3"]) {
    for (const bg of ["paper", "card", "wash"]) {
      it(`${text} on ${bg} reaches 4.5:1`, () => {
        expect(ratio(hex(text), hex(bg))).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});

describe("the phone bar", () => {
  it("is hidden from the medium width up", () => {
    expect(read("src/components/client/tabs.tsx")).toMatch(/md:hidden/);
  });
});

describe("service names (LEDGER 4dz)", () => {
  const NAMES = {
    website: ["Website Design & Build", "تصميم وبناء المواقع"],
    logo: ["Logo & Brand Identity", "الشعار والهوية البصرية"],
    profile: ["Company Profile & Business Kit", "ملف الشركة وأدوات الأعمال"],
  } as const;
  const data = JSON.parse(read("../../org/services.json")) as
    { routes: { id: string; name: string; nameAr?: string }[] };
  const store = JSON.parse(read(
    "../../org/client-arabic/groups/services.json")) as
    { ar: Record<string, string | string[]> };
  const filed = (k: string) => [store.ar[k]].flat().join("");
  const contract = read("../../packages/contract/src/marketing-product.ts");
  for (const [id, [english, arabic]] of Object.entries(NAMES)) {
    it(`${id} has the agreed names in data, contract and messages`, () => {
      const route = data.routes.find((r) => r.id === id);
      expect(route?.name).toBe(english);
      expect(route?.nameAr).toBeUndefined();
      expect(filed(`${id}.name`)).toBe(arabic);
      expect(contract).toContain(`name: "${english}"`);
      expect(en.services[id as keyof typeof NAMES]).toBe(english);
      expect(ar.services[id as keyof typeof NAMES]).toBe(arabic);
    });
  }
});

describe("the search line is not called AI search (LEDGER 4ip, 4kw)", () => {
  it("never says AI search in the words a client reads", () => {
    for (const m of [en, ar]) {
      const words = JSON.stringify(m);
      expect(words).not.toMatch(/\bAI[ -]search\b/i);
      expect(words).not.toContain("بحث الذكاء الاصطناعي");
    }
  });
});

describe("the search service names all five parts (LEDGER 4lg)", () => {
  const FIVE = ["SEO", "GEO", "AEO", "AIO", "SXO"];
  const keys = ["seo", "geo", "aeo", "aio", "sxo"] as const;
  for (const [name, m] of [["en", en], ["ar", ar]] as const) {
    it(`${name}: each part has its plain line`, () => {
      const money = m.me.money as unknown as Record<string, string>;
      keys.forEach((k, i) => {
        const line = `${money[`${k}Note`]} ${money[`${k}More`] ?? ""}`;
        expect(line, k).toContain(FIVE[i]);
        expect(line.trim().startsWith(`${FIVE[i]}: `), k).toBe(true);
        expect(line.length).toBeGreaterThan(10);
      });
    });
  }
  it("words the lines as the owner's settled text", () => {
    const money = en.me.money as unknown as Record<string, string>;
    expect(`${money.sxoNote} ${money.sxoMore}`).toBe("SXO: The page people "
      + "land on answers them and leads them to get in touch.");
    const arm = ar.me.money as unknown as Record<string, string>;
    expect(`${arm.aioNote} ${arm.aioMore}`).toBe("AIO: الظهور في الملخص "
      + "الذي يعرضه Google أعلى نتائجه.");
  });
  it("shows the note for the five-part name as for the old one", () => {
    expect(lineName("SEO, GEO, AEO, AIO and SXO").kind).toBe("seo-geo");
  });
});
