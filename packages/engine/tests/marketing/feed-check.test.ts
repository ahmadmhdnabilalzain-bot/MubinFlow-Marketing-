import { describe, expect, it } from "vitest";
import { marketingReadFeed, marketingFeedSplit }
  from "../../src/marketing/feed-read";
import { marketingCheckFeed, marketingFeedPrice }
  from "../../src/marketing/feed-check";

const H = "id,title,description,link,image_link,price,availability,"
  + "brand,condition,gtin";
const good = "A1,Ethiopian beans 250g,Washed roast,"
  + "https://shop.example/a1,https://shop.example/a1.jpg,"
  + "45.00 AED,in_stock,Rimal,new,3234567890126";
const run = (rows: string[], o: object = {}) => {
  const r = marketingCheckFeed({ text: [H, ...rows].join("\n"),
    targets: ["google"], ...o });
  if (!r.ok) throw new Error(r.message);
  return r;
};
const sizes = { "https://shop.example/a1.jpg": { width: 800,
  height: 800 } };

describe("feed reader", () => {
  it("splits quoted cells, doubled quotes and embedded commas", () => {
    expect(marketingFeedSplit("a,\"b,c\",\"say \"\"hi\"\"\"\n1,2,3", ","))
      .toEqual([["a", "b,c", "say \"hi\""], ["1", "2", "3"]]);
  });
  it("reads TSV and sniffs it", () => {
    const r = marketingReadFeed({ text: "id\ttitle\nA\tOne" });
    expect(r).toMatchObject({ ok: true, format: "tsv" });
    if (r.ok) expect(r.rows[0]?.fields).toEqual({ id: "A", title: "One" });
  });
  it("reads RSS with g: prefixes, CDATA and entities", () => {
    const x = "<?xml version=\"1.0\"?><rss><channel><item>"
      + "<g:id>X1</g:id><title><![CDATA[Tea & co]]></title>"
      + "<g:price>9.00 SAR</g:price></item><item><g:id>X2</g:id>"
      + "<title>A &amp; B</title></item></channel></rss>";
    const r = marketingReadFeed({ text: x });
    if (!r.ok) throw new Error(r.message);
    expect(r.rows.map((q) => q.fields.title)).toEqual(["Tea & co",
      "A & B"]);
    expect(r.rows[0]?.fields.price).toBe("9.00 SAR");
  });
  it("reads Atom entries", () => {
    const r = marketingReadFeed({ text: "<feed><entry><id>1</id>"
      + "</entry></feed>" });
    expect(r).toMatchObject({ ok: true, format: "xml" });
  });
  it("refuses a header with no rows and XML with no items", () => {
    expect(marketingReadFeed({ text: "id,title" }).ok).toBe(false);
    expect(marketingReadFeed({ text: "<rss></rss>" }).ok).toBe(false);
    expect(marketingReadFeed({ text: "" }).ok).toBe(false);
  });
});

describe("feed check", () => {
  it("passes a clean AED row", () => {
    const r = run([good], { country: "AE", images: sizes,
      today: "2027-02-01" });
    expect(r.faults).toEqual([]);
    expect(r.pass).toBe(true);
  });
  it("names row and field for a missing required field", () => {
    const r = run([good, "A2,,d,https://x.example/p,"
      + "https://x.example/i.jpg,5.00 AED,in_stock,B,new,"]);
    const f = r.faults.find((x) => x.code === "missing"
      && x.field === "title");
    expect(f).toMatchObject({ row: 2, target: "google",
      severity: "error" });
  });
  it("flags a bad price, a symbol, and a zero price", () => {
    const r = run([good.replace("45.00 AED", "AED 45"),
      good.replace("A1", "A2").replace("45.00 AED", "0.00 AED")]);
    expect(r.faults.map((x) => x.code)).toEqual(
      expect.arrayContaining(["bad-price", "zero-price"]));
  });
  it("holds a Saudi feed to SAR and a UAE feed to AED", () => {
    expect(run([good], { country: "SA" }).faults.some(
      (x) => x.code === "wrong-currency")).toBe(true);
    expect(run([good.replace("AED", "SAR")], { country: "SA" })
      .faults.some((x) => x.code === "wrong-currency")).toBe(false);
    expect(run([good.replace("AED", "USD")], { country: "AE" })
      .faults[0]?.message).toContain("sells in AED");
  });
  it("flags mixed currencies once", () => {
    const r = run([good, good.replace("A1", "A2").replace("AED", "SAR")]);
    expect(r.faults.filter((x) => x.code === "mixed-currency"))
      .toHaveLength(1);
  });
  it("checks availability per platform", () => {
    expect(run([good.replace("in_stock", "in stock")]).faults
      .some((x) => x.code === "bad-availability")).toBe(true);
    const m = run([good.replace("in_stock", "in stock")],
      { targets: ["meta"] });
    expect(m.faults.some((x) => x.code === "bad-availability"))
      .toBe(false);
  });
  it("needs availability_date for a Google preorder", () => {
    const r = run([good.replace("in_stock", "preorder")]);
    expect(r.faults.some((x) => x.field === "availability_date"))
      .toBe(true);
  });
  it("limits titles: 150 for Google, 200 for Meta", () => {
    const t = good.replace("Ethiopian beans 250g", "T".repeat(180));
    expect(run([t]).faults.some((x) => x.code === "too-long"))
      .toBe(true);
    expect(run([t], { targets: ["meta"] }).faults.some(
      (x) => x.code === "too-long")).toBe(false);
    const m = good.replace("Ethiopian beans 250g", "T".repeat(201));
    expect(run([m], { targets: ["meta"] }).faults.some(
      (x) => x.code === "too-long")).toBe(true);
  });
  it("marks a missing Meta field a warning, a Google one an error", () => {
    const row = good.replace("Rimal", "").replace("in_stock", "in stock");
    const g = run([row]);
    const m = run([row], { targets: ["meta"] });
    expect(g.faults[0]?.severity).toBe("error");
    expect(m.faults[0]?.severity).toBe("warning");
    expect(m.pass).toBe(true);
  });
  it("checks image size: warns before 2027-01-31, errors after", () => {
    const small = { "https://shop.example/a1.jpg": { width: 300,
      height: 600 } };
    const before = run([good], { images: small, today: "2026-12-10" });
    expect(before.faults[0]).toMatchObject({ code: "image-small",
      severity: "warning" });
    const after = run([good], { images: small, today: "2027-01-31" });
    expect(after.faults[0]?.severity).toBe("error");
  });
  it("checks Meta image weight and reports unmeasured images", () => {
    const heavy = { "https://shop.example/a1.jpg": { width: 800,
      height: 800, bytes: 9 * 1024 * 1024 } };
    expect(run([good], { targets: ["meta"], images: heavy }).faults
      .some((x) => x.code === "image-heavy")).toBe(true);
    expect(run([good]).faults[0]?.code).toBe("size-unknown");
  });
  it("flags duplicate ids, bad links, bad GTIN and placeholder brand",
    () => {
      const dup = good.replace("https://shop.example/a1,", "ftp://x,")
        .replace("3234567890126", "12345").replace("Rimal", "N/A");
      const r = run([good, dup]);
      const codes = r.faults.map((x) => x.code);
      expect(codes).toEqual(expect.arrayContaining(["duplicate",
        "bad-url", "bad-gtin", "placeholder-brand"]));
    });
  it("checks both targets and says nothing is a promise", () => {
    const r = run([good], { targets: ["google", "meta"] });
    expect(r.note).toContain("within the rules we hold");
  });
  it("refuses unreadable input", () => {
    expect(marketingCheckFeed({ text: "x", extra: 1 }).ok).toBe(false);
    expect(marketingCheckFeed({ text: "id,title" }).ok).toBe(false);
  });
  it("reads a price", () => {
    expect(marketingFeedPrice("12.50 SAR")).toEqual({ amount: 12.5,
      currency: "SAR" });
    expect(marketingFeedPrice("12,50 SAR")).toBeNull();
  });
});
