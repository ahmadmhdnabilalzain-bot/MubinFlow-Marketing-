import { describe, expect, it } from "vitest";
import products from "./fixtures/products.json";
import answers from "./fixtures/answers.json";
import {
  buildPrompt, gate, productSchema, recordedPort, rewriteFeed, toCsv,
  type Answer, type Product,
} from "../src/index";

const port = recordedPort(answers);
const run = (ps: Product[], channels?: ("google" | "meta")[]) =>
  rewriteFeed(ps, port, { lint: () => [], ...(channels && { channels }) });
const facts = (i: number) => productSchema.parse(products[i]);
const good = answers["p1:google"] as Answer;

const codes = async (a: Answer, i = 0, ch: "google" | "meta" = "google") =>
  (await gate({ answer: a, product: facts(i), channel: ch }))
    .map((f) => f.code);
const edit = (en: Partial<Answer["en"]>, ar: Partial<Answer["ar"]> = {}) =>
  ({ en: { ...good.en, ...en }, ar: { ...good.ar, ...ar } }) as Answer;

describe("rewriteFeed", () => {
  it("accepts a clean pair and rejects an invented colour", async () => {
    const r = await run([products[0] as Product]);
    expect(r.accepted.map((a) => a.channel)).toEqual(["google"]);
    const bad = r.rejected[0];
    expect(bad?.channel).toBe("meta");
    expect(bad?.reasons.map((x) => x.code)).toContain("invented_attribute");
    expect(bad?.reasons.find((x) => x.words === "blue")).toBeTruthy();
  });

  it("skips a product with a missing required fact", async () => {
    const r = await run([products[1] as Product]);
    expect(r.accepted).toHaveLength(0);
    expect(r.rejected.map((x) => x.reasons[0]?.code)).toEqual([
      "missing_fact", "missing_fact",
    ]);
    expect(r.rejected[0]?.reasons.map((x) => x.words)).toEqual(["colour"]);
  });

  it("lets a proven claim through and bans an unproven one", async () => {
    const r = await run([products[2] as Product]);
    expect(r.accepted.map((a) => a.channel)).toEqual(["google"]);
    const codesMeta = r.rejected[0]?.reasons.map((x) => x.code) ?? [];
    expect(codesMeta).toContain("banned_claim");
    expect(codesMeta).toContain("invented_number");
    const words = r.rejected[0]?.reasons.map((x) => x.words) ?? [];
    expect(words).toContain("best");
    expect(words).toContain("مضمون");
  });

  it("reports a port with no answer, not a crash", async () => {
    const r = await rewriteFeed([products[0] as Product], recordedPort({}), {
      lint: () => [], channels: ["google"],
    });
    expect(r.rejected[0]?.reasons[0]?.code).toBe("port_error");
  });

  it("rejects an answer that is not a pair", async () => {
    const odd = recordedPort({ "p1:google": { en: { title: "x" } } });
    const r = await rewriteFeed([products[0] as Product], odd, {
      lint: () => [], channels: ["google"],
    });
    expect(r.rejected[0]?.reasons[0]?.code).toBe("bad_answer");
  });

  it("uses a lint function when one is given", async () => {
    const lint = (t: string) => t.includes("shirt")
      ? [{ code: "voice", lang: "en" as const, words: "shirt", message: "m" }]
      : [];
    const r = await rewriteFeed([products[0] as Product], port, {
      lint, channels: ["google"],
    });
    expect(r.accepted).toHaveLength(0);
    expect(r.rejected[0]?.reasons.map((x) => x.code)).toContain("voice");
  });
});

describe("gate", () => {
  it("passes the clean pair", async () => {
    expect(await codes(good)).toEqual([]);
  });

  it("flags an invented number, also in Arabic digits", async () => {
    const en = edit({ description: "A linen shirt in size 40 for men." });
    expect(await codes(en))
      .toContain("invented_number");
    const ar = edit({}, {
      description: "قميص كتان رجالي أبيض مقاس ٤٠ من Nila",
    });
    expect(await codes(ar)).toContain("invented_number");
  });

  it("flags a Latin name in the Arabic copy that is not a fact", async () => {
    const ar = edit({}, { title: "Zara قميص كتان رجالي أبيض مقاس M" });
    const got = await gate({
      answer: ar, product: facts(0), channel: "google",
    });
    expect(got.find((f) => f.code === "invented_name")?.words).toBe("zara");
  });

  it("flags a material that is not in the facts", async () => {
    const en = edit({ title: "Nila Men's Cotton Shirt, White, Size M" });
    expect(await codes(en)).toContain("invented_attribute");
  });

  it("enforces length limits per channel", async () => {
    const long = edit({ title: "Nila " + "Linen ".repeat(30) });
    expect(await codes(long)).toContain("title_too_long");
    const mid = edit({ title: "Nila Linen ".repeat(16).trim() });
    expect(await codes(mid, 0, "google")).toContain("title_too_long");
    expect(await codes(mid, 0, "meta")).not.toContain("title_too_long");
    expect(await codes(edit({ description: "Short" })))
      .toContain("description_too_short");
  });

  it("flags capitals, emoji and the wrong language", async () => {
    expect(await codes(edit({ title: "NILA MEN LINEN SHIRT WHITE M" })))
      .toContain("all_caps");
    expect(await codes(edit({ title: "Nila Men's Linen Shirt 🔥, White M" })))
      .toContain("decoration");
    expect(await codes(edit({}, { title: "Nila linen shirt white M" })))
      .toContain("wrong_language");
    expect(await codes(edit({ title: "Nila قميص كتان رجالي أبيض" })))
      .toContain("wrong_language");
  });

  it("flags offers and certification words in both languages", async () => {
    const en = edit({ description: "Certified linen shirt for men, on sale." });
    const ar = edit({}, { description: "قميص كتان رجالي أبيض مع خصم كبير." });
    const words = async (a: Answer) => (await gate({
      answer: a, product: facts(0), channel: "google",
    })).filter((f) => f.code === "banned_claim").map((f) => f.words);
    expect(await words(en))
      .toEqual(expect.arrayContaining(["certified", "sale"]));
    expect(await words(ar)).toContain("خصم");
  });

  it("does not flag a banned word inside a longer word", async () => {
    const en = edit({
      description: "A white linen shirt for men from Nila, an unsalable M.",
    });
    expect(await codes(en)).toEqual([]);
  });
});

describe("copy-lint", () => {
  const rules = async (a: Answer) => (await gate({
    answer: a, product: facts(0), channel: "google",
  })).filter((f) => f.code.startsWith("claim-"));

  it("catches an English claim through copy-lint", async () => {
    const en = edit({ description: "A compliant linen shirt for men, white." });
    const got = await rules(en);
    expect(got.map((f) => f.lang)).toContain("en");
    expect(got.map((f) => f.words.toLowerCase())).toContain("compliant");
  });

  it("catches an Arabic claim through copy-lint", async () => {
    const ar = edit({}, { description: "قميص كتان رجالي أبيض معتمد." });
    const got = await rules(ar);
    expect(got.map((f) => f.lang)).toContain("ar");
    expect(got.map((f) => f.words)).toContain("معتمد");
  });

  it("is the default; a given function replaces it", async () => {
    const en = edit({ description: "A compliant linen shirt for men, white." });
    const r = recordedPort({ "p1:google": en });
    const def = await rewriteFeed([products[0] as Product], r, {
      channels: ["google"],
    });
    expect(def.accepted).toHaveLength(0);
    const off = await rewriteFeed([products[0] as Product], r, {
      lint: () => [], channels: ["google"],
    });
    expect(off.rejected[0]?.reasons.map((x) => x.code))
      .not.toContain("claim-compliance");
  });
});

describe("prompt and output", () => {
  it("builds a prompt from the facts only", async () => {
    const p = buildPrompt(facts(0), "google", undefined);
    expect(p).toContain("Brand: Nila");
    expect(p).toContain("- colour: White / أبيض");
    expect(p).toContain("at most 150 characters");
  });

  it("writes rows for accepted answers only", async () => {
    const r = await run([products[0] as Product, products[2] as Product]);
    const csv = toCsv(r.accepted, "google", "ar");
    expect(csv.split("\n")).toHaveLength(4);
    expect(csv).toContain('"p3",');
    expect(toCsv(r.accepted, "meta", "en")).not.toContain("p1");
  });
});
