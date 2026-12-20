import { describe, expect, it } from "vitest";
import {
  ensureInvoice, invoiceRows, storeBook,
} from "@payroll/marketing-signup";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { supplierOf } from "../src/server/issuer";

// LEDGER 4vk, 4ru, 4io: the invoice carries the company's published
// details, no tax number, no VAT wording, and no placeholder text.
const order = (client: string) => ({ id: "o1", client, state: "paid",
  lines: [{ kind: "content", description: "Content package",
    quantity: 1, unitFils: 250_000, netFils: 250_000 }],
  netFils: 250_000, grossFils: 250_000, creditFils: 0 }) as never;

async function issue(env: Record<string, string>) {
  const host = marketingMemoryHost({ start: "2026-12-07T09:00:00.000Z" });
  const book = storeBook(host.ports.store, host.capabilities.billing);
  const supplier = supplierOf(env as NodeJS.ProcessEnv);
  const inv = await ensureInvoice({ book, supplier, order: order("c1"),
    at: "2026-12-20T09:00:00.000Z" });
  expect(inv).not.toBeNull();
  const rows = invoiceRows(inv!);
  return { inv: inv!, supplier,
    text: JSON.stringify([rows, inv!.supplier]) };
}

describe("the invoice issuer", () => {
  it("carries name, Dubai address and licence only", async () => {
    const { text, inv } = await issue({});
    expect(text).toContain("QuotesDone Technologies");
    expect(text).toContain("كوتس دن للتكنولوجيا");
    expect(text).toContain("Dubai, United Arab Emirates");
    expect(text).toContain("DET Dubai Trader Licence No. 1633275");
    expect(text).not.toMatch(/VAT|TRN|taxNumber/i);
    expect(text).not.toContain("(placeholder)");
    expect(text).not.toMatch(/contact/i);
    expect("taxNumber" in inv.supplier).toBe(false);
  });
  it("shows the contact once it is set, and is then complete",
    async () => {
      const { text, supplier } = await issue({
        MARKETING_INVOICE_CONTACT: "billing@example.ae" });
      expect(text).toContain("billing@example.ae");
      expect(supplier.placeholder).toBe(false);
    });
  it("stays marked incomplete while the contact is unset", () => {
    expect(supplierOf({} as NodeJS.ProcessEnv).placeholder).toBe(true);
    expect(supplierOf({} as NodeJS.ProcessEnv).contact).toBeUndefined();
  });
});
