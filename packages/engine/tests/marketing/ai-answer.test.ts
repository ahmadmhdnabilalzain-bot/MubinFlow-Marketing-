import { describe, expect, it } from "vitest";
import {
  marketingAiAnswerRun, marketingAiAnswerSet, marketingAiRates,
  marketingAiRead, marketingAiTrend,
} from "../../src/marketing";
import type {
  MarketingAiAnswerClient, MarketingAiCaller, MarketingAiRecord,
} from "../../src/marketing";

const client: MarketingAiAnswerClient = {
  brand: ["Sahaab", "سحاب"],
  competitors: [{ name: "Glow Clinic", aliases: ["Glow"] },
    { name: "Noor Derm", aliases: ["نور"] }],
  ownDomains: ["sahaab.example"],
};

const prompts = (en: number, ar: number) => [
  ...Array.from({ length: en }, (_, i) => ({ id: `en-${i}`,
    language: "en", kind: "category",
    text: `Best laser clinic in Dubai ${i}` })),
  ...Array.from({ length: ar }, (_, i) => ({ id: `ar-${i}`,
    language: "ar", kind: "category",
    text: `أفضل عيادة ليزر في دبي ${i}` })),
];

describe("prompt set", () => {
  it("accepts a set, counts languages and fingerprints it", () => {
    const a = marketingAiAnswerSet(prompts(20, 20));
    const b = marketingAiAnswerSet(prompts(20, 20));
    expect(a.ok && a.perLanguage).toEqual({ en: 20, ar: 20 });
    expect(a.ok && a.warnings).toEqual([]);
    expect(a.ok && b.ok && a.fingerprint === b.fingerprint).toBe(true);
    const c = marketingAiAnswerSet(prompts(20, 19));
    expect(c.ok && c.fingerprint !== (a.ok && a.fingerprint)).toBe(true);
  });
  it("warns on size and on a missing language", () => {
    const s = marketingAiAnswerSet(prompts(5, 0));
    expect(s.ok && s.warnings.join(" ")).toContain("30 to 50");
    expect(s.ok && s.warnings.join(" ")).toContain("No Arabic");
  });
  it("refuses repeats, wrong tags and bad shapes", () => {
    const dup = [...prompts(1, 0), ...prompts(1, 0)];
    expect(marketingAiAnswerSet(dup)).toMatchObject({ ok: false,
      code: "bad-prompt-set" });
    const wrong = [{ id: "x", language: "ar", kind: "brand",
      text: "plain English" }];
    expect(marketingAiAnswerSet(wrong)).toMatchObject({ ok: false });
    const wrong2 = [{ id: "x", language: "en", kind: "brand",
      text: "عيادة" }];
    expect(marketingAiAnswerSet(wrong2)).toMatchObject({ ok: false });
    expect(marketingAiAnswerSet("nope")).toMatchObject({ ok: false });
    expect(marketingAiAnswerSet([])).toMatchObject({ ok: false });
  });
});

describe("reading one answer", () => {
  it("finds the brand, its place and the rivals in order", () => {
    const r = marketingAiRead(client,
      "Top picks: Glow Clinic, then Sahaab, and Noor Derm.");
    expect(r).toMatchObject({ named: true, position: 2, brandsNamed: 3,
      competitors: ["Glow Clinic", "Noor Derm"] });
  });
  it("is not fooled by a longer word or a missing brand", () => {
    expect(marketingAiRead(client, "Sahaabs is another thing.").named)
      .toBe(false);
    const r = marketingAiRead(client, "Only Glow is named.");
    expect(r).toMatchObject({ named: false, position: null,
      brandsNamed: 1, competitors: ["Glow Clinic"] });
  });
  it("reads Arabic names with marks and an attached prefix", () => {
    const r = marketingAiRead(client,
      "أنصح بـ عيادة نُورْ ثم والسَّحاب في دبي.");
    expect(r.competitors).toEqual(["Noor Derm"]);
    expect(r.named).toBe(true);
    expect(r.position).toBe(2);
  });
  it("collects sources from the list and the text, own flagged", () => {
    const r = marketingAiRead(client,
      "See https://www.sahaab.example/laser. and https://a.test/x).",
      ["https://a.test/x", "not a url", "https://blog.sahaab.example/p"]);
    expect(r.sources.map((s) => s.domain)).toEqual(["a.test",
      "blog.sahaab.example", "sahaab.example"]);
    expect(r.sources.map((s) => s.own)).toEqual([false, true, true]);
    expect(r.ownCited).toBe(true);
  });
  it("does not count a look-alike domain as the client's own", () => {
    const r = marketingAiRead(client, "https://notsahaab.example/a");
    expect(r.ownCited).toBe(false);
  });
});

function caller(f: (n: number, id: string) => string | Error):
  MarketingAiCaller {
  let n = 0;
  return async ({ prompt }) => {
    const out = f(n++, prompt.id);
    if (out instanceof Error) throw out;
    return { answer: out, productVersion: "stand-in-1" };
  };
}

describe("running the set", () => {
  const base = { client, prompts: prompts(3, 2), products: ["stand-in"],
    date: "2026-12-10" };
  it("records one entry per prompt, product and run", async () => {
    const res = await marketingAiAnswerRun({ ...base, runs: 2,
      caller: caller((n) => n % 2 ? "Sahaab and Glow" : "Glow only") });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.records).toHaveLength(10);
    expect(res.records[0]).toMatchObject({ promptId: "en-0",
      language: "en", run: 1, productVersion: "stand-in-1" });
    expect(res.records[9]!.run).toBe(2);
  });
  it("records a throw or an empty reply as failed, not as absent",
    async () => {
      const res = await marketingAiAnswerRun({ ...base,
        caller: caller((n) => n === 0 ? new Error("rate limited")
          : n === 1 ? "  " : "Sahaab") });
      if (!res.ok) throw new Error("refused");
      expect(res.records[0]).toMatchObject({ failed: "rate limited" });
      expect(res.records[1]!.failed).toContain("no answer");
      expect(res.records[0]!.read).toBeUndefined();
      const r = marketingAiRates(res.records)
        .find((x) => x.language === "en")!;
      expect(r).toMatchObject({ answers: 1, failed: 2, named: 1 });
    });
  it("refuses a bad date, client, runs, products or set", async () => {
    const c = caller(() => "x");
    const code = async (o: object) => {
      const r = await marketingAiAnswerRun({ ...base, caller: c, ...o });
      return r.ok ? "ok" : r.code;
    };
    expect(await code({ date: "2026-02-30" })).toBe("bad-date");
    expect(await code({ client: { brand: [] } })).toBe("bad-client");
    expect(await code({ runs: 0 })).toBe("bad-runs");
    expect(await code({ runs: 6 })).toBe("bad-runs");
    expect(await code({ products: [] })).toBe("no-products");
    expect(await code({ prompts: [] })).toBe("bad-prompt-set");
  });
});

const rec = (date: string, i: number, lang: "en" | "ar",
  named: boolean, own = false): MarketingAiRecord => ({
  promptId: `${lang}-${i}`, language: lang, product: "p", run: 1, date,
  read: { named, position: named ? 1 : null, brandsNamed: named ? 1 : 0,
    competitors: [], ownCited: own,
    sources: own ? [{ url: "https://sahaab.example/a",
      domain: "sahaab.example", own: true }] : [] },
});

describe("rates and trend", () => {
  it("reports each language apart, with counts and plain words", () => {
    const rs = [...Array.from({ length: 10 }, (_, i) =>
      rec("2026-12-10", i, "en", i < 6, i < 2)),
    ...Array.from({ length: 10 }, (_, i) =>
      rec("2026-12-10", i, "ar", false))];
    const [ar, en] = marketingAiRates(rs);
    expect(en).toMatchObject({ language: "en", named: 6,
      mentionRate: 0.6, citationRate: 0.2, meanPosition: 1 });
    expect(ar!.line).toContain("not named in 10 of 10");
    expect(ar!.mentionRate).toBe(0);
  });
  it("says nothing when no answer came back", () => {
    const [r] = marketingAiRates([{ promptId: "a", language: "en",
      product: "p", run: 1, date: "2026-12-10", failed: "x" }]);
    expect(r).toMatchObject({ answers: 0, mentionRate: null });
    expect(r!.line).toContain("nothing can be said");
  });
  it("finds a rise, a fall and a flat change over runs", () => {
    const set = (d: string, k: number) => Array.from({ length: 10 },
      (_, i) => rec(d, i, "en", i < k));
    const up = marketingAiTrend([...set("2026-11-01", 2),
      ...set("2026-12-01", 6)]);
    expect(up[0]).toMatchObject({ direction: "up", change: 0.4 });
    const down = marketingAiTrend([...set("2026-12-01", 2),
      ...set("2026-11-01", 6)]);
    expect(down[0]).toMatchObject({ direction: "down", change: -0.4 });
    const flat = marketingAiTrend([...set("2026-11-01", 5),
      ...set("2026-12-01", 5)]);
    expect(flat[0]!.direction).toBe("flat");
  });
  it("refuses to call a trend from one run or a thin one", () => {
    const one = marketingAiTrend(Array.from({ length: 10 }, (_, i) =>
      rec("2026-11-01", i, "en", true)));
    expect(one[0]).toMatchObject({ direction: "not-enough-data",
      change: null });
    const thin = marketingAiTrend([
      ...Array.from({ length: 10 }, (_, i) =>
        rec("2026-11-01", i, "en", true)),
      ...Array.from({ length: 3 }, (_, i) =>
        rec("2026-12-01", i, "en", false))]);
    expect(thin[0]!.direction).toBe("not-enough-data");
  });
});
