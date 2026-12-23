import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../src/marketing";

const METHODS: Record<string, string[]> = {
  store: ["create", "replace", "get", "list", "remove", "leaseDue",
    "returnLease", "expireLeases", "range", "transaction",
    "operatorViewClientIds",
    "acquireRunLease", "renewRunLease", "releaseRunLease",
    "issueInvoiceNumber"],
  identity: ["current", "require"],
  audit: ["append", "list", "verify"],
  files: ["put", "read", "putStream", "putFile", "readStream", "readToFile",
    "uploadAddress", "receiveUpload", "finishUpload", "publicAddress",
    "remove"],
  secrets: ["seal", "open", "forget"],
  notify: ["put", "list", "markRead"],
  clock: ["now", "localDate"],
  rates: ["rateOn"],
  payments: ["saveCard", "charge", "authorise", "captureHold",
    "releaseHold", "holdWindow", "readCharge", "readByKey",
    "verifyEvent"],
  finance: ["record"],
  people: ["customer", "saveCustomer", "consent", "saveConsent"],
  runner: ["run"],
  connector: ["capabilities", "link", "refresh", "unlink", "accountState",
    "publish", "removePost", "createCampaign", "updateCampaign",
    "raiseTotal", "createAudience", "activate", "pause", "setAccountLimit",
    "boost", "read", "readResults", "readSpend", "readInvoices",
    "listConversations", "reply", "moderate", "handleCallback"],
  media: ["analyse", "render", "renderPiece", "estimate", "generate"],
  viewer: ["watch", "listen"], site: ["look", "read", "text"],
  publicFigures: ["account", "can", "posts"],
};

/** Every method answers with an `ok`, but `can`, which is a yes or no. */
function answered(label: string, r: any) {
  if (label === "publicFigures.can") expect(typeof r, label).toBe("boolean");
  else expect(typeof r?.ok, label).toBe("boolean");
}

describe("what a service is given", () => {
  it("is exactly the interface of each port, and no test hook", () => {
    const { ports } = marketingMemoryHost();
    expect(Object.keys(ports).sort()).toEqual(Object.keys(METHODS).sort());
    for (const [name, want] of Object.entries(METHODS)) {
      const port = (ports as unknown as Record<string, object>)[name]!;
      expect(Object.keys(port).sort(), name).toEqual([...want].sort());
    }
  });
  it("keeps the hands on `test`, apart from the ports", () => {
    const { test, ports } = marketingMemoryHost();
    expect(Object.keys(test).sort()).toEqual(["audit", "clock",
      "connector", "identity", "payments"]);
    expect(Object.keys(test.audit)).toEqual(["tamper"]);
    expect(Object.keys(test.clock).sort()).toEqual(["advance", "peek",
      "set"]);
    for (const hook of ["tamper", "set", "advance", "peek", "script",
      "signEvent", "effects", "signIn", "signOut", "callLog", "failNext",
      "holderConfirms", "spend", "addConversation"]) {
      for (const port of Object.values(ports)) {
        expect(hook in port, hook).toBe(false);
      }
    }
  });
});

describe("nothing throws", () => {
  const fixed: [string, string, unknown[]][] = [
    ["store", "leaseDue", ["demo-bakery", null]],
    ["store", "list", ["demo-bakery", "switch", "not a function"]],
    ["store", "get", ["demo-bakery", "constructor", "x"]],
    ["store", "create", ["demo-bakery", "toString", {}]],
    ["store", "transaction", ["demo-bakery", 5]],
    ["secrets", "seal", ["demo-bakery", null]],
    ["files", "put", ["demo-bakery", null]],
    ["files", "read", ["demo-bakery", null]],
    ["files", "putStream", ["demo-bakery", null]],
    ["files", "putFile", ["demo-bakery", { purpose: "media", path: null }]],
    ["files", "readStream", [null, null]],
    ["files", "readToFile", ["demo-bakery", "demo-bakery/media/x.mp4", null]],
    ["files", "uploadAddress", ["demo-bakery", null]],
    ["files", "receiveUpload", [null, null]],
    ["files", "finishUpload", ["demo-bakery", null]],
    ["files", "publicAddress", [null, null, null]],
    ["files", "remove", [null, null]],
    ["notify", "put", ["demo-bakery", null]],
    ["payments", "saveCard", ["demo-bakery", null]],
    ["payments", "charge", [null, "demo-bakery", null]],
    ["payments", "verifyEvent", [null, null]],
    ["runner", "run", ["demo-bakery", null]],
    ["connector", "handleCallback", ["instagram", null]],
  ];
  it.each(fixed)("%s.%s takes the odd input the reviewer found",
    async (port, method, args) => {
      const { ports } = marketingMemoryHost();
      const fn = (ports as any)[port][method] as (...a: unknown[]) =>
        Promise<any>;
      const r = await fn(...args);
      expect(typeof r.ok).toBe("boolean");
      expect(r.ok).toBe(false);
    });
  it("answers every method of every port, for any input at all",
    async () => {
      const { ports } = marketingMemoryHost({ transactionMs: 50 });
      const calls = Object.entries(ports).flatMap(([name, port]) =>
        Object.entries(port as unknown as Record<string, unknown>)
          .filter(([, f]) => typeof f === "function")
          .map(([method, f]) => [`${name}.${method}`,
            f as (...a: unknown[]) => Promise<any>] as const));
      expect(calls.length).toBe(Object.values(METHODS).flat().length);
      await fc.assert(fc.asyncProperty(
        fc.array(fc.anything(), { maxLength: 4 }), async (args) => {
          for (const [label, f] of calls) {
            let r: any;
            try {
              r = await f(...args);
            } catch (e) {
              throw new Error(`${label} threw: ${String(e)}`);
            }
            answered(label, r);
          }
        }), { numRuns: 150 });
    });
  it("answers every method for any client and any text, too", async () => {
    const { ports } = marketingMemoryHost({ transactionMs: 50 });
    const calls = Object.entries(ports).flatMap(([name, port]) =>
      Object.entries(port as unknown as Record<string, unknown>).map(([m, f]) =>
        [`${name}.${m}`, f as (...a: unknown[]) => Promise<any>] as const));
    await fc.assert(fc.asyncProperty(fc.string(), fc.string(),
      fc.json().map((j) => JSON.parse(j)), async (a, b, c) => {
        for (const [label, f] of calls) {
          const r = await f(a, b, c).catch((e: unknown) => {
            throw new Error(`${label} threw: ${String(e)}`);
          });
          answered(label, r);
        }
      }), { numRuns: 100 });
  });
});
