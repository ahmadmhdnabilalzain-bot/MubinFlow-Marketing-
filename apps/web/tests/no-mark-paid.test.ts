// LEDGER 4qx: nobody marks an order paid. Paid is set only by the
// provider's signature-verified event (packages/signup callback), or
// by the study credit covering an order whole (nothing left to pay),
// or by a provider charge that succeeded (billing order). Anything
// else that writes the paid state, or offers a way to, fails here.
// Planted once: a file under src writing `state: "paid"` failed it.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const walk = (d: string): string[] => !existsSync(d) ? []
  : readdirSync(d).flatMap((n) => {
    if (n === "node_modules" || n === ".next") return [];
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const packages = readdirSync(join(ROOT, "packages")).map((n) =>
  join(ROOT, "packages", n, "src"));
const product = [join(ROOT, "apps/web/src"), ...packages,
  join(ROOT, "tools")].flatMap(walk)
  .filter((f) => /\.(ts|tsx|mjs)$/.test(f))
  .filter((f) => !/\.(test|fixture)\./.test(f));
const rel = (f: string) => relative(ROOT, f);
const ALLOWED = new Set([
  "packages/signup/src/callback.ts", // the verified event
  "packages/signup/src/by-credit.ts", // the study credit covers it whole
  "packages/marketing/src/marketing/services/billing-order.ts",
  // puts a payment the verified event recorded (recordVerifiedPayment,
  // called only after the signature check) on its order file
  "packages/host-prod/src/runner-orders.ts",
  // the client's own shop order, marked paid only from the shop's pay
  // door (`confirmPayment` asks the door; only the door's word counts)
  "packages/site-shop/src/orders.ts",
  // the ads order's own file: `openAdsOrder` takes the verified payment
  // event as its proof, refuses without one and writes nothing (4qx);
  // its only caller is the verified-payment starter (host-prod
  // order-machines `adsMachine`)
  "packages/worker-service/src/ads-order.ts",
]); // a provider charge that succeeded
const WRITES = /state:\s*["']paid["']|markPaid|markedBy/;
// `paid: true` writes only as a record built into a binding or handed
// to a store; a type declaration or a view of it only names the state.
const TYPE_DECL = /(?:export\s+)?type\s+\w+\s*=\s*\{[^}]*\}/g;
const RECORD = /(?:=|\.(?:put|set)\([^)]*,)\s*\{[^{}]*\bpaid:\s*true\b/;
export const writesPaid = (src: string): boolean =>
  WRITES.test(src) || RECORD.test(src.replace(TYPE_DECL, ""));

describe("4qx: no code path marks an order paid except the verified "
  + "Stripe event", () => {
  it("no file outside the allowed list writes the paid state", () => {
    const hits = product.filter((f) => !ALLOWED.has(rel(f)))
      .filter((f) => !rel(f).startsWith("packages/delivery-profiles/"))
      .filter((f) => writesPaid(readFileSync(f, "utf8"))).map(rel);
    expect(hits).toEqual([]);
  });
  it("the match flags a real write and spares a read", () => {
    expect(writesPaid('const rec = { paid: true, paidAt: at };')).toBe(true);
    expect(writesPaid('await put(C, k, { paid: true, paidAt })')).toBe(false);
    expect(writesPaid('await e.records.put(C, k, { paid: true })'))
      .toBe(true);
    expect(writesPaid('const o = { ...x, state: "paid" };')).toBe(true);
    expect(writesPaid("markPaid(order)")).toBe(true);
    expect(writesPaid("type R = { paid: true; paidAt: string };"))
      .toBe(false);
    expect(writesPaid("out.push({ order, paid: true, waiting });"))
      .toBe(false);
  });
  it("openAdsOrder is called only from the verified-payment starter",
    () => {
      const callers = product.filter((f) => /openAdsOrder\(/
        .test(readFileSync(f, "utf8"))).map(rel).sort();
      expect(callers).toEqual([
        "packages/host-prod/src/order-machines.ts",
        "packages/worker-service/src/ads-order.ts"]);
    });
  it("the manual paths are gone", () => {
    expect(existsSync(join(ROOT,
      "apps/web/src/app/operator/orders/actions.ts"))).toBe(false);
    const gate = readFileSync(join(ROOT, "packages/signup/src/gate.ts"),
      "utf8");
    expect(gate).not.toMatch(/"operator"/);
    const moves = readFileSync(join(ROOT,
      "tools/lib/visual-flow-moves.mjs"), "utf8");
    expect(moves).not.toMatch(/export function pay\b/);
  });
  it("no product file imports the test fixture that stands for it", () => {
    const hits = product.filter((f) => /payment-event\.fixture/
      .test(readFileSync(f, "utf8"))).map(rel);
    expect(hits).toEqual([]);
  });
});
