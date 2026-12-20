// The owner's screens over the demo store (fictional, a test fixture):
// the same record readers as the live store, orders in different
// stages, costs per service and per order from usage records, the
// support view, no VAT wording, regular and bold in the PDF.
import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { datasetFor } from "../src/owner/build";
import { toPdf } from "../src/owner/pdf";
import { widthOf } from "../src/owner/pdf-text";
import { SUBJECTS, type Dataset, type Subject } from "../src/owner/model";
import type { Facts } from "../src/owner/facts";
import { loadFacts } from "../src/server/owner/facts";
import type { Seat } from "../src/server/seat";
import { demoStore } from "./owner-demo-store";
import { pdfText } from "./owner-files";

let facts: Facts;
const seen = process.env.MARKETING_OWNER_FIXTURE;
beforeAll(async () => {
  const file = path.join(mkdtempSync(path.join(tmpdir(), "demo-")),
    "store.json");
  writeFileSync(file, JSON.stringify(demoStore()));
  process.env.MARKETING_OWNER_FIXTURE = file;
  const r = await loadFacts({} as Seat);
  if (!r.ok) throw new Error(r.message);
  facts = r.value;
});
afterAll(() => {
  if (seen === undefined) delete process.env.MARKETING_OWNER_FIXTURE;
  else process.env.MARKETING_OWNER_FIXTURE = seen;
});

const ds = (s: Subject, id?: string): Dataset =>
  datasetFor(facts, s, id ? { id } : {})!;
const tbl = (d: Dataset, id: string) =>
  d.tables.find((t) => t.id === id)!;
const text = (d: Dataset, lang: "en" | "ar") => JSON.stringify(d, (_, v) =>
  v && typeof v === "object" && "en" in v && "ar" in v ? v[lang] : v);

describe("the demo store", () => {
  it("holds three clients and orders in different states and stages",
    () => {
      expect(facts.clients).toHaveLength(3);
      expect(facts.orders).toHaveLength(7);
      expect(new Set(facts.orders.map((o) => o.state)))
        .toEqual(new Set(["paid", "awaiting-payment", "payment-failed"]));
      expect(new Set(facts.orders.map((o) => o.stage)).size)
        .toBeGreaterThan(3);
      const rows = tbl(ds("orders"), "orders").rows;
      expect(rows).toHaveLength(7);
      expect(tbl(ds("orders"), "orders").columns.map((c) => c.key))
        .toContain("stage");
    });

  it("is fictional: no real address or phone number", () => {
    const all = JSON.stringify(demoStore());
    expect(all).not.toMatch(/@[a-z0-9-]+\.(com|ae|net|org)/i);
    expect(all).not.toMatch(/\+?971\s?\d|\b05\d[ -]?\d{3}/);
  });
});

describe("costs, from the usage records, with no price or revenue", () => {
  const d = () => ds("costs");
  it("adds up per service and per order", () => {
    const service = tbl(d(), "service").rows;
    expect(service.length).toBeGreaterThanOrEqual(4);
    const sum = (rows: unknown[][], at: number) =>
      rows.reduce((a: number, r) => a + Number(r[at]), 0);
    const total = facts.costs.reduce((a, c) => a + c.costMicros, 0);
    expect(sum(service, 3)).toBe(total);
    const order = tbl(d(), "order").rows;
    expect(sum(order, 4)).toBe(total);
    expect(order.length).toBe(new Set(facts.costs.map((c) => c.order)).size);
    expect(tbl(d(), "provider").rows.length).toBeGreaterThanOrEqual(4);
  });

  it("shows one order's cost lines", () => {
    const id = facts.orders[0]!.id;
    const lines = tbl(ds("order", id), "lines").rows;
    expect(lines).toHaveLength(facts.costs.filter((c) => c.order === id)
      .length);
  });

  it("names no revenue and no price", () => {
    for (const lang of ["en", "ar"] as const) {
      expect(text(d(), lang)).not.toMatch(/revenue|margin|profit|إيراد|ربح/i);
    }
  });
});

describe("support (LEDGER 4rt)", () => {
  it("lists every form entry and complaint, newest first", () => {
    const d = ds("support");
    const rows = tbl(d, "entries").rows;
    expect(rows).toHaveLength(4);
    const at = rows.map((r) => String(r[0]));
    expect([...at].sort().reverse()).toEqual(at);
    expect(d.kpis.find((k) => k.id === "complaints")!.value).toBe(2);
  });
});

describe("the per-client console and the grants list", () => {
  it("shows a client's orders with cost, reviews and tickets", () => {
    const d = ds("client", "harbour-loaf");
    const ids = d.tables.map((t) => t.id);
    for (const t of ["orders", "reviews", "tickets"]) {
      expect(ids).toContain(t);
    }
    expect(tbl(d, "orders").rows).toHaveLength(3);
    expect(tbl(d, "tickets").rows).toHaveLength(1);
  });
  it("lists the connection grants on the health view", () => {
    expect(tbl(ds("health"), "grants").rows).toHaveLength(2);
  });
  it("planted: a held scheduling order is a row of 'Held orders and why'",
    () => {
      const h = facts.health!;
      const held = { ...facts, health: { ...h, snapshot: { ...h.snapshot,
        runs: { ...h.snapshot.runs, held: 1 }, heldOrders: [{ client:
          "harbour-loaf", unit: "schedule-order:o1", why:
          "no social form on the order", since: "2026-12-20T09:00:00Z" }] } } };
      const d = datasetFor(held, "health", {})!;
      const t = tbl(d, "held-orders");
      expect(t.title.en).toBe("Held orders and why");
      expect(t.title.ar).toMatch(/[\u0600-\u06FF]/);
      expect(t.rows).toHaveLength(1);
      expect(JSON.stringify(t.rows[0])).toContain(
        "no social form on the order");
      expect(d.kpis.find((k) => k.id === "held")!.value).toBe(1);
      expect(tbl(ds("health"), "held-orders").rows).toHaveLength(0);
    });
});

describe("no VAT wording anywhere (LEDGER 4ru)", () => {
  const VAT = /\bvat\b|value[- ]added|ضريبة القيمة المضافة|ض\.ق\.م/i;
  it("is absent from every dataset in both languages", () => {
    for (const s of SUBJECTS) {
      const id = s === "client" ? facts.clients[0]!.client
        : s === "order" ? facts.orders[0]!.id : undefined;
      for (const lang of ["en", "ar"] as const) {
        expect(text(ds(s, id), lang), `${s} ${lang}`).not.toMatch(VAT);
      }
    }
  });
  it("is absent from the owner's code", () => {
    const src = path.resolve(import.meta.dirname, "../src");
    const walk = (d: string): string[] => readdirSync(d).flatMap((n) => {
      const p = path.join(d, n);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
    for (const t of ["app/owner", "owner", "server/owner",
      "components/owner"]) {
      // rules.ts names the word only to remove it from a ledger row
      for (const f of walk(path.join(src, t))
        .filter((x) => !x.endsWith("server/owner/rules.ts"))) {
        expect(readFileSync(f, "utf8"), f).not.toMatch(VAT);
      }
    }
  });
});

describe("the PDF uses a regular face for body text", () => {
  it("measures regular narrower than bold, Latin and Arabic", () => {
    for (const s of ["Orders awaiting payment", "الطلبات بانتظار الدفع"]) {
      expect(widthOf(s, 8, "regular")).toBeLessThan(widthOf(s, 8, "bold"));
    }
  });
  it("makes a readable PDF in both languages", () => {
    for (const lang of ["en", "ar"] as const) {
      const pdf = toPdf(ds("costs"), lang);
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
      expect(pdfText(pdf).texts.length).toBeGreaterThan(20);
    }
  });
});
