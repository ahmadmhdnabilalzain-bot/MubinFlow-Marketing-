import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import type {
  MarketingAdapterCapability, MarketingBillingCapability,
  MarketingWorkerCapability,
} from "../../src/marketing";
import * as pkg from "../../src/marketing";
import { fx, uid } from "./kit";

const ROOT = join(__dirname, "..", "..");

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    return e.isDirectory() ? files(p) : p.endsWith(".ts") ? [p] : [];
  });
}

describe("who may act", () => {
  it("does not compile a forged capability", () => {
    // @ts-expect-error a worker capability cannot be written by hand
    const w: MarketingWorkerCapability = {};
    // @ts-expect-error nor a billing capability
    const b: MarketingBillingCapability = { billing: true };
    // @ts-expect-error nor an adapter capability
    const a: MarketingAdapterCapability = { purposes: ["platform-token"] };
    expect([w, b, a]).toHaveLength(3);
  });
  it("does not let one kind of capability stand for another", () => {
    const host = pkg.marketingMemoryHost();
    // @ts-expect-error the billing capability is not a worker's
    const w: MarketingWorkerCapability = host.capabilities.billing;
    expect(pkg.marketingHolds(w, "worker")).toBe(false);
    expect(pkg.marketingHolds(host.capabilities.worker, "worker"))
      .toBe(true);
  });
  it("refuses at run time a forged or borrowed capability", async () => {
    const host = pkg.marketingMemoryHost();
    const { client } = await pkg.marketingSeedClient(host);
    const p = host.ports;
    const post = fx("post", client, { id: uid(50) });
    const forged = Object.freeze({ worker: true });
    for (const cap of [forged, host.capabilities.billing,
      host.capabilities.adapter]) {
      expect(await p.connector.publish(cap as never, client,
        { idempotencyKey: "idem-key-1", post }))
        .toMatchObject({ ok: false, code: "not-permitted" });
    }
    expect(await p.payments.charge(host.capabilities.worker as never,
      client, { idempotencyKey: "bill-0001", cardRef: "card_1",
        amount: "1.00" })).toMatchObject({ code: "not-permitted" });
  });
  it("mints capabilities in one place, used by one other", () => {
    const hits = [...files(join(ROOT, "src")), ...files(join(ROOT, "tests"))]
      .filter((f) => !f.endsWith("capabilities.test.ts"))
      .filter((f) => /marketingMintCapabilities|\bminted\b/
        .test(readFileSync(f, "utf8")))
      .map((f) => relative(ROOT, f)).sort();
    expect(hits).toEqual(["src/marketing/memory/host.ts",
      "src/marketing/ports/capability.ts"]);
  });
  it("makes no capability by the symbols it holds", () => {
    const hits = files(join(ROOT, "src"))
      .filter((f) => /Symbol\(\s*"marketing-(worker|billing|adapter)"/
        .test(readFileSync(f, "utf8"))).map((f) => relative(ROOT, f));
    expect(hits).toEqual(["src/marketing/ports/capability.ts"]);
  });
  it("hands the host's capabilities only through `capabilities`", () => {
    const host = pkg.marketingMemoryHost();
    expect(Object.keys(host).sort()).toEqual(["capabilities", "ids",
      "ports"]);
    const holds = JSON.stringify(host.ports);
    expect(holds).not.toContain("marketing-worker");
  });
});

describe("names", () => {
  it("starts every export with marketing, Marketing or MARKETING_", () => {
    const bad = Object.keys(pkg).filter((k) =>
      !/^(marketing|Marketing|MARKETING_)/.test(k));
    expect(bad).toEqual([]);
  });
});
