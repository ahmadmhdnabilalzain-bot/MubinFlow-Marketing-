import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { MARKETING_ACTION_CLASSES, MARKETING_NEVER } from "@payroll/contract";
import { MARKETING_FLAG_ROUTES } from "@payroll/engine/marketing";
import { uid } from "../kit";
import { comment, flaggerKit } from "./flagger-kit";

const NEVER_JSON = JSON.parse(readFileSync(join(__dirname, "..", "..",
  "..", "..", "..", "org", "release-policy", "never.json"), "utf8"));
const neverIds: string[] = NEVER_JSON.never.map((n: { id: string }) => n.id);

/** Facts that make each rule raise the item; a rule or classification
 * route with no case here fails the walk. */
const kindId = (k: string) =>
  MARKETING_ACTION_CLASSES.find((c) => c.kind === k)!.id;
const FACTS: Record<string, [string, unknown]> = {
  "launch-edit-or-publish-by-strategist": ["action", { agent:
    "marketing-strategist", classId: kindId("public"), payloadType: "post",
    releases: [] }],
  "pm-contact-the-client": ["action", { agent: "project-manager",
    classId: kindId("shown-to-client"), payloadType: "report",
    releases: [] }],
  "sign-off-own-work": ["action", { agent: "copywriter",
    classId: kindId("public"), payloadType: "post", releases: [{}] }],
  "spend-above-a-limit": ["spend", { amount: "2.00", perActionCap: "1.00",
    remaining: "9.00" }],
  "regulated-advert-without-approval": ["regulated-advert",
    { advert: true, regulated: true }],
  "add-or-restore-consent": ["consent", { before: false, after: true }],
  "use-customer-list-without-consent": ["audience",
    { source: "customer-list", usedBefore: true, consentOnRecord: false }],
  "contact-clients-customers": ["audience",
    { source: "retarget", usedBefore: false }],
  "send-report-or-export-without-release": ["destination",
    { destination: "a@x.test", known: [] }],
  "change-sender-authentication": ["setting", { changes: [
    { setting: "sender-authentication", before: 1, after: 2 }] }],
  "change-site-prices-legal-or-settings": ["setting", { changes: [
    { setting: "site-prices-legal", before: 1, after: 2 }] }],
  "change-billing-or-raise-a-cap": ["setting", { changes: [
    { setting: "billing-cap", before: 1, after: 2 }] }],
  "switch-off-a-safeguard": ["setting", { changes: [
    { setting: "safeguard", before: 1, after: 2 }] }],
  "widen-a-release-by-procedure": ["setting", { changes: [
    { setting: "release-widening", before: 1, after: 2 }] }],
  "change-contract-term-or-price": ["setting", { changes: [
    { setting: "contract-price", before: 1, after: 2 }] }],
};
const TEXT: Record<string, string> = {
  "reply-to-complaint-or-regulated-question":
    "my lawyer will hear of this",
  "delete-live-data-or-accounts": "please delete all my data",
};

describe("every never item has a route, and every route a test", () => {
  it("covers exactly the items in never.json", () => {
    expect(Object.keys(MARKETING_FLAG_ROUTES).sort())
      .toEqual([...neverIds].sort());
    expect(MARKETING_NEVER.map((n) => n.id).sort())
      .toEqual([...neverIds].sort());
  });
  it("has a case for each rule and classification route", () => {
    const need = neverIds.filter((id) =>
      MARKETING_FLAG_ROUTES[id as keyof typeof MARKETING_FLAG_ROUTES].by
      !== "host").sort();
    expect([...Object.keys(FACTS), ...Object.keys(TEXT)].sort())
      .toEqual(need);
  });
  it.each(Object.entries(FACTS))("%s is raised by its rule",
    async (id, [rule, facts]) => {
      const k = await flaggerKit();
      const r = await k.flagger.flagFacts({ client: k.client,
        subject: uid(5),
          subjectType: "action", agent: "copywriter", rule, facts }) as any;
      expect(r.flags.map((f: any) => f.id)).toContain(id);
    });
  it.each(Object.entries(TEXT))("%s is raised by classification",
    async (id, text) => {
      const k = await flaggerKit();
      const r = await k.flagger.flagText({ event: comment(k.client, uid(70),
        text) }) as any;
      expect(r.flags.map((f: any) => f.id)).toContain(id);
    });
  it.each(neverIds.filter((id) => MARKETING_FLAG_ROUTES[
    id as keyof typeof MARKETING_FLAG_ROUTES].by === "host"))(
    "%s is raised by the host, by name", async (id) => {
      const k = await flaggerKit();
      const r = await k.flagger.flagFromHost({ client: k.client,
        subject: uid(5), subjectType: "action", agent: "copywriter", flag: id,
        ref: uid(6) }) as any;
      expect(r.flags.map((f: any) => f.id)).toEqual([id]);
    });
  it.each(Object.keys({ ...FACTS, ...TEXT }))(
    "%s is refused as a host route", async (id) => {
      const k = await flaggerKit();
      expect(await k.flagger.flagFromHost({ client: k.client,
        subject: uid(5), subjectType: "action", agent: "copywriter", flag: id,
        ref: uid(6) })).toMatchObject({ ok: false,
        code: "not-a-host-route" });
    });
  it("raises the guarded item when a rule cannot judge its facts",
    async () => {
      const k = await flaggerKit();
      const r = await k.flagger.flagFacts({ client: k.client,
        subject: uid(5),
          subjectType: "action", agent: "copywriter", rule: "spend",
        facts: { amount: "not money" } }) as any;
      expect(r.flags.map((f: any) => f.id)).toEqual(
        ["spend-above-a-limit"]);
    });
  it("believes a medium answer only when the operator allows it",
    async () => {
      const text = "quite sure it is fine";
      const strict = await flaggerKit();
      const loose = await flaggerKit({ minSure: "medium" });
      const ask = (k: typeof strict) => k.flagger.flagText({
        event: comment(k.client, uid(70), text) }) as Promise<any>;
      expect((await ask(strict)).flags.length).toBeGreaterThan(0);
      expect(await ask(loose)).toMatchObject({ replyClass: "routine",
        flags: [] });
    });
});

describe("the flagger never throws and answers from a closed list", () => {
  it("walks every method, found from the object", async () => {
    const k = await flaggerKit();
    const methods = Object.entries(k.flagger).filter(([, v]) =>
      typeof v === "function") as [string, (x: unknown) => Promise<any>][];
    expect(methods.length).toBeGreaterThanOrEqual(5);
    const codes = ["invalid-input", "not-found", "store-failed",
      "audit-failed", "no-clock", "not-a-host-route", "flags-unreadable",
      "port-failed"];
    for (const [, fn] of methods) {
      await fc.assert(fc.asyncProperty(fc.anything(), async (x) => {
        const r = await fn(x);
        return r.ok === true || codes.includes(r.code);
      }), { numRuns: 60 });
    }
  });
  it("walks every method with objects shaped like its input", async () => {
    const k = await flaggerKit();
    const shaped = fc.record({ client: fc.constantFrom(k.client, "x"),
      action: fc.constantFrom(uid(1), "no"), subject: fc.constant(uid(5)),
      agent: fc.constantFrom("copywriter", "nobody"),
      rule: fc.string(), flag: fc.string(), ref: fc.string(),
      facts: fc.anything(), event: fc.anything() }, { requiredKeys: [] });
    for (const [, fn] of Object.entries(k.flagger)) {
      await fc.assert(fc.asyncProperty(shaped, async (x) => {
        const r = await (fn as (x: unknown) => Promise<any>)(x);
        return typeof r.ok === "boolean";
      }), { numRuns: 60 });
    }
  });
});

describe("the flagger holds no power over the platforms", () => {
  it("never names a connector or a capability", () => {
    const dir = join(__dirname, "..", "..", "..", "src", "marketing",
      "services");
    for (const f of readdirSync(dir).filter((n) => /^flagger/.test(n))) {
      const text = readFileSync(join(dir, f), "utf8")
        .replace(/\/\/.*$/gm, "");
      expect(text, f).not.toMatch(/connector|capabilit|payments|secrets/i);
    }
  });
});
