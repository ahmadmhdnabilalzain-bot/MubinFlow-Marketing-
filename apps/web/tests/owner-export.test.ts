import { describe, expect, it } from "vitest";
import { datasetFor } from "../src/owner/build";
import { makeReport } from "../src/owner/export";
import { SUBJECTS, type Subject } from "../src/owner/model";
import { toCsv } from "../src/owner/csv";
import { seeded } from "./owner-fixture";
import { pdfText, unzip } from "./owner-files";

const ids: Partial<Record<Subject, string>> = { client: "c-bakery",
  order: "o-1" };
const facts = seeded();
const make = (s: Subject) => datasetFor(facts, s,
  ids[s] ? { id: ids[s]! } : {})!;

describe("every view is a dataset", () => {
  it.each(SUBJECTS)("%s has a title, in both languages", (s) => {
    const d = make(s);
    expect(d).not.toBeNull();
    expect(d.title.en.length).toBeGreaterThan(0);
    expect(/[\u0600-\u06FF]/.test(d.title.ar) || s === "client").toBe(true);
    expect(d.kpis.length + d.tables.length).toBeGreaterThan(0);
  });
  it("shows no money while prices are parked", () => {
    const text = JSON.stringify([make("overview"), make("orders")]);
    expect(text).not.toMatch(/netFils|grossFils|"aed"/);
  });
  it("names no client or order that does not exist", () => {
    expect(datasetFor(facts, "client", { id: "nobody" })).toBeNull();
    expect(datasetFor(facts, "order", { id: "nope" })).toBeNull();
    expect(datasetFor(facts, "client", {})).toBeNull();
  });
});

describe("CSV", () => {
  it("is UTF-8 with a mark, holds the figures and quotes commas", () => {
    const csv = toCsv(make("costs"), "en");
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain("By agent seat");
    expect(csv).toContain("copywriter,2,1,0.42");
  });
  it("holds Arabic and keeps a formula from running", () => {
    const d = make("clients");
    d.tables[0]!.rows[0]![1] = "=SUM(A1)";
    const csv = toCsv(d, "ar");
    expect(csv).toContain("العملاء");
    expect(csv).toContain("'=SUM(A1)");
  });
});

describe("XLSX", () => {
  const parts = (s: Subject, lang: "en" | "ar") =>
    unzip(makeReport(make(s), "xlsx", lang).body);
  it("is a workbook: a summary and a sheet for each table", () => {
    const p = parts("costs", "en");
    expect(Object.keys(p)).toEqual(expect.arrayContaining(
      ["[Content_Types].xml", "xl/workbook.xml", "xl/styles.xml"]));
    const sheets = (p["xl/workbook.xml"]!.match(/<sheet /g) ?? []).length;
    expect(sheets).toBe(1 + make("costs").tables.length);
    for (const [k, v] of Object.entries(p)) {
      if (k.endsWith(".xml") || k.endsWith(".rels")) {
        expect(v.startsWith("<?xml")).toBe(true);
      }
    }
  });
  it("keeps numbers as numbers and money as dollars", () => {
    const p = parts("costs", "en");
    const sheet = Object.entries(p).find(([k, v]) =>
      k.startsWith("xl/worksheets/") && v.includes("copywriter"))![1];
    expect(sheet).toMatch(/<c r="D\d+" s="2"><v>0\.42<\/v><\/c>/);
  });
  it("reads right to left in Arabic and holds Arabic", () => {
    const p = parts("costs", "ar");
    expect(p["xl/worksheets/sheet1.xml"]).toContain('rightToLeft="1"');
    expect(p["xl/workbook.xml"]).toMatch(/[\u0600-\u06FF]/);
    expect(p["xl/worksheets/sheet1.xml"]).toContain("كلفة الوكلاء");
  });
  it("escapes what is typed into a cell", () => {
    const d = make("clients");
    d.tables[0]!.rows[0]![1] = "A & <B>";
    const p = unzip(makeReport(d, "xlsx", "en").body);
    expect(p["xl/worksheets/sheet2.xml"]).toContain("A &amp; &lt;B&gt;");
  });
});

describe("PDF", () => {
  it("is a PDF of pages with outlines and the words as text", () => {
    const b = makeReport(make("overview"), "pdf", "en").body;
    expect(b.subarray(0, 5).toString()).toBe("%PDF-");
    expect(b.toString("latin1")).toContain("%%EOF");
    const t = pdfText(b);
    expect(t.paths).toBeGreaterThan(100);
    expect(t.texts.join("|")).toContain("Overview");
    expect(t.texts.join("|")).toContain("Clients");
  });
  it("holds Arabic text, set right to left", () => {
    const b = makeReport(make("costs"), "pdf", "ar").body;
    const s = b.toString("latin1");
    expect(s).toContain("/Lang (ar)");
    expect(s).toContain("/Direction /R2L");
    const t = pdfText(b);
    const arabic = t.texts.filter((x) => /[\u0600-\u06FF]/.test(x));
    expect(arabic.length).toBeGreaterThan(10);
    // an Arabic run is stored as it stands on the page: reversed
    const title = [...make("costs").title.ar].reverse().join("");
    expect(t.texts).toContain(title);
    expect(t.paths).toBeGreaterThan(100);
  });
  it("breaks a long table over pages", () => {
    const d = make("costs");
    const row = d.tables[0]!.rows[0]!;
    d.tables[0]!.rows = Array.from({ length: 120 }, () => row);
    const s = makeReport(d, "pdf", "en").body.toString("latin1");
    expect(Number(/\/Count (\d+)/.exec(s)![1])).toBeGreaterThan(2);
  });
});
