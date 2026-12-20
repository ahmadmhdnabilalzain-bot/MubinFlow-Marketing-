import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { supplierOf } from "../src";

// LEDGER 4vk: we are not VAT registered. No supplier, issuer or
// fixture anywhere carries a tax number or placeholder text.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const SKIP = new Set(["node_modules", ".claude", ".next", "dist"]);
// the schema and the invoice writer only pass a tax number on if held
const ALLOWED = ["packages/contract/src/marketing-product-signup.ts",
  "packages/signup/src/invoice.ts",
  "packages/signup/tests/no-tax-number.test.ts",
  "apps/web/tests/invoice-issuer.test.ts"];

function walk(dir: string, out: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const f = path.join(dir, n);
    if (statSync(f).isDirectory()) walk(f, out);
    else if (/\.(ts|tsx|json)$/.test(n)) out.push(f);
  }
  return out;
}

describe("4vk: no supplier carries a tax number or placeholder text", () => {
  it("the issuer holds none, with or without a contact", () => {
    for (const env of [{}, { MARKETING_INVOICE_CONTACT: "a@b.example" }]) {
      const s = supplierOf(env);
      expect("taxNumber" in s).toBe(false);
      expect(JSON.stringify(s)).not.toMatch(/\(placeholder\)/i);
    }
  });
  it("no source or fixture sets a supplier's taxNumber or says "
    + "(placeholder)", () => {
    const dirs = ["packages", "apps", "tests"].map((d) =>
      path.join(ROOT, d));
    const bad = dirs.flatMap((d) => walk(d)).filter((f) => {
      const rel = path.relative(ROOT, f);
      if (ALLOWED.includes(rel)) return false;
      const t = readFileSync(f, "utf8");
      return /["']?taxNumber["']?\s*:\s*["'`]/.test(t)
        || /PLACEHOLDER_SUPPLIER|\(placeholder\)/.test(t);
    }).map((f) => path.relative(ROOT, f));
    expect(bad).toEqual([]);
  });
});
