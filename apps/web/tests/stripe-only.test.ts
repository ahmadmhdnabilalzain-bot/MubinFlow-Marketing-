// LEDGER 4rj: Stripe is the only payment provider; any other provider
// code goes. The product's own code (apps, packages, tools) names no
// other provider, has no package of one, no switch between providers
// and no config key for one. Planted: a file naming one is caught.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import {
  HostConfigSchema as HostConfig,
} from "../../../packages/host-prod/src/config";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const walk = (d: string): string[] => !existsSync(d) ? []
  : readdirSync(d).flatMap((n) => {
    if (n === "node_modules" || n === ".next") return [];
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const rel = (f: string) => relative(ROOT, f);
const packages = readdirSync(join(ROOT, "packages"));
// product code: sources of the apps and packages, and the flow tools
const product = [join(ROOT, "apps/web/src"), join(ROOT, "tools"),
  ...packages.map((n) => join(ROOT, "packages", n, "src"))]
  .flatMap(walk).filter((f) => /\.(ts|tsx|mjs|json)$/.test(f))
  .filter((f) => !/\.(test|fixture)\./.test(f));
// the other gateways a UAE shop could name; never this product's own
const OTHER = new RegExp("\\b(" + ["telr", "paytabs", "payfort",
  "amazon payment services", "network international", "checkout\\.com",
  "tap payments", "adyen", "razorpay", "paypal", "tabby", "tamara"]
  .join("|") + ")\\b", "i");

/** The files of `files` that name another provider. */
const naming = (files: Record<string, string>) =>
  Object.entries(files).filter(([, t]) => OTHER.test(t)).map(([f]) => f);

describe("4rj: no provider but Stripe exists", () => {
  it("has one payment adapter package, and it is Stripe's", () => {
    expect(packages.filter((n) => n.startsWith("pay-"))).toEqual(
      ["pay-stripe"]);
  });
  it("names no other provider in the product's code", () => {
    const hits = naming(Object.fromEntries(product.map((f) =>
      [rel(f), readFileSync(f, "utf8")])));
    expect(hits).toEqual([]);
  });
  it("the host's pay vendor is Stripe or the scripted stand-in", () => {
    const src = readFileSync(join(ROOT,
      "packages/host-prod/src/vendors.ts"), "utf8");
    expect(src).toMatch(/name: "stripe" \| "scripted"/);
    expect(src).not.toMatch(/telr/i);
  });
  it("the host's configuration has no key for another provider", () => {
    const base = HostConfig.safeParse({});
    expect(base.success).toBe(true);
    const bad = HostConfig.safeParse({ vendors: { telr: { on: true } } });
    expect(bad.success).toBe(false);
    expect(Object.keys((base.success ? base.data : { vendors: {} })
      .vendors).filter((k) => /telr|tap|paytabs|payfort/i.test(k)))
      .toEqual([]);
  });
  it("planted: a file that names another provider is caught", () => {
    const planted = { "packages/x/src/pay.ts":
      'import { chooseTelr } from "@payroll/marketing-pay-telr";',
    "packages/x/src/ok.ts": "export const x = 1;" };
    expect(naming(planted)).toEqual(["packages/x/src/pay.ts"]);
  });
});
