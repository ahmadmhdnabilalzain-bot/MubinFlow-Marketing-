import { describe, expect, it } from "vitest";
import { buildPdf, ensureInvoice, invoiceRows } from "../src";
import { payByEvent, signedUp, supplier, world } from "./kit";

describe("the invoice PDF", () => {
  it("holds English and Arabic rows as vector outlines", async () => {
    const w = world();
    const { client, order } = await signedUp(w);
    await payByEvent(w, client, order.id);
    const paid = (await w.book.order(client, order.id))!;
    const inv = (await ensureInvoice({ book: w.book, supplier,
      order: paid, at: "2026-12-07T09:00:00Z" }))!;
    const rows = invoiceRows(inv);
    expect(rows.some((r) => r.en.startsWith("VAT"))).toBe(false);
    expect(rows.some((r) => r.ar.length > 0)).toBe(true);
    expect(rows.some((r) => r.en.includes("Your website, full price")))
      .toBe(true);
    expect(rows.some((r) => r.en.includes("accountant"))).toBe(false);
    const bytes = buildPdf(rows);
    const text = Buffer.from(bytes).toString("latin1");
    expect(text.startsWith("%PDF-1.4")).toBe(true);
    expect(text).toContain("startxref");
    // outlines, not text objects: no font is needed to read it
    expect(text).not.toContain("/Font");
    expect(text.match(/ c\n/g)!.length).toBeGreaterThan(100);
    expect(bytes.length).toBeGreaterThan(5000);
  });
});
