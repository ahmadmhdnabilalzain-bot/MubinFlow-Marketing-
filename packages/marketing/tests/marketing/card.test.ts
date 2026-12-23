import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { marketingLooksLikeCardNumber } from "@payroll/contract";
import { marketingIsKey } from "../../src/marketing";
import { fx, seededHost, uid } from "./kit";

const CARDS = ["4242424242424242", "4111111111111111", "5555555555554444",
  "378282246310005", "6011111111111117", "3530111333300000",
  "30569309025904", "5105105105105100", "4000056655665556",
  "2223003122003222", "4012888888881881", "6200000000000005"];
const spaced = (c: string) => c.replace(/(\d{4})(?=\d)/g, "$1 ");
const dashed = (c: string) => c.replace(/(\d{4})(?=\d)/g, "$1-");
const FORMS = CARDS.flatMap((c) => [c, spaced(c), dashed(c)]);

describe("the one rule for a card number", () => {
  it("knows every well-known test card, plain, spaced and dashed", () => {
    for (const f of FORMS) {
      expect(marketingLooksLikeCardNumber(f), f).toBe(true);
      expect(marketingLooksLikeCardNumber(`pay with ${f} now`), f)
        .toBe(true);
    }
  });
  it("lets through what is not one", () => {
    for (const t of ["bill-2026-12-06-0001", "4242 4242 4242 4241",
      "call 0501234567", "12 digits 123456789012", ""]) {
      expect(marketingLooksLikeCardNumber(t), t).toBe(false);
    }
  });
  it("never takes a UUID or a keyed id for a card number as a key",
    () => {
      fc.assert(fc.property(fc.uuid(), (u) => marketingIsKey(u)),
        { numRuns: 10000 });
      fc.assert(fc.property(fc.nat(10 ** 15), fc.nat(99999),
        (a, b) => marketingIsKey(`bill-${a}-${b}-idem`)),
      { numRuns: 10000 });
    });
  it("refuses every test card as a key, by shape", () => {
    for (const f of FORMS) expect(marketingIsKey(f), f).toBe(false);
  });
});

describe("free text holding a random UUID is never refused", () => {
  it("in every free-text input, 10,000 times", async () => {
    const { host, client } = await seededHost();
    const c = host.ports.connector, w = host.capabilities.worker;
    const l = host.capabilities.link;
    const post = fx("post", client, { id: uid(50) });
    host.test.connector.addConversation(client, "instagram", "conv-1", "Hi");
    let n = 0;
    for (const u of fc.sample(fc.uuid(), 10000)) {
      expect(marketingLooksLikeCardNumber(`Ref ${u} is ready.`), u)
        .toBe(false);
      n++;
      const k = (i: number) => `uuid-text-${n}-${i}`;
      const rs = await Promise.all([
        c.publish(w, client, { idempotencyKey: k(1),
          post: { ...post, words: `Order ${u} is ready` } }),
        c.reply(w, client, { idempotencyKey: k(2), platform: "instagram",
          conversationId: "conv-1", words: `Thanks, ${u}!` }),
        c.createAudience(w, client, { idempotencyKey: k(3),
          audience: { ...fx("audience-spec", client), name: `List ${u}` } }),
        c.link(l, "demo-cafe", { platform: "instagram",
          wayIn: "operator-app", credential: "demo-credential-12345",
          accountLabelData: `acct ${u}`, consents: [] }),
      ]);
      rs.forEach((r, i) => expect(r, `${u} #${i}`).toMatchObject({ ok: true }));
    }
  }, 60000);
});

describe("keys that are right are never refused at random", () => {
  it("accepts 10,000 UUIDs and 10,000 keyed ids at the connector",
    async () => {
      const { host, client } = await seededHost();
      const c = host.ports.connector, w = host.capabilities.worker;
      const keys = [...fc.sample(fc.uuid(), 10000),
        ...fc.sample(fc.tuple(fc.nat(10 ** 15), fc.nat(99999)), 10000)
          .map(([a, b]) => `limit-${a}-${b}-key`)];
      for (const k of keys) {
        const r = await c.setAccountLimit(w, client, { idempotencyKey: k,
          platform: "meta-ads", amount: "9.00" });
        if (!r.ok) throw new Error(`${k}: ${r.code}`);
      }
    }, 60000);
  it("accepts 10,000 UUIDs and 10,000 keyed ids at payments", async () => {
    const { host, client } = await seededHost();
    const p = host.ports.payments, b = host.capabilities.billing;
    const card = ((await p.saveCard(client,
      { providerRef: "pm_demo_a1" })) as any).cardRef;
    const keys = [...fc.sample(fc.uuid(), 10000),
      ...fc.sample(fc.tuple(fc.nat(10 ** 15), fc.nat(99999)), 10000)
        .map(([a, n]) => `bill-${a}-${n}-key`)];
    for (const k of keys) {
      const r = await p.charge(b, client, { idempotencyKey: k,
        cardRef: card, amount: "1.00" });
      if (!r.ok) throw new Error(`${k}: ${r.code}`);
    }
  }, 60000);
});

describe("a card number is refused wherever text or a key is taken", () => {
  it("in every free-text input, and as a key", async () => {
    const { host, client } = await seededHost();
    const c = host.ports.connector, w = host.capabilities.worker;
    const p = host.ports.payments, b = host.capabilities.billing;
    const l = host.capabilities.link;
    const post = fx("post", client, { id: uid(50) });
    const conv = "conv-1";
    host.test.connector.addConversation(client, "instagram", conv, "Hi");
    const card = ((await p.saveCard(client,
      { providerRef: "pm_demo_a1" })) as any).cardRef as string;
    // Each call with `text`, `key` and `ref` in the places a card could go.
    const calls = (text: string, key: (i: number) => string, ref: string) =>
      Promise.all([
        c.publish(w, client, { idempotencyKey: key(1),
          post: { ...post, words: `Call ${text} today` } }),
        c.reply(w, client, { idempotencyKey: key(2),
          platform: "instagram", conversationId: conv, words: text }),
        c.createAudience(w, client, { idempotencyKey: key(3),
          audience: { ...fx("audience-spec", client), name: text } }),
        c.link(l, "demo-cafe", { platform: "instagram",
          wayIn: "operator-app", credential: "demo-credential-12345",
          accountLabelData: `acct ${text}`, consents: [] }),
        p.saveCard(client, { providerRef: ref }),
        c.setAccountLimit(w, client, { idempotencyKey: key(4),
          platform: "meta-ads", amount: "9.00" }),
        p.charge(b, client, { idempotencyKey: key(5), cardRef: card,
          amount: "1.00" }),
        p.charge(b, client, { idempotencyKey: key(6), cardRef: ref,
          amount: "1.00" }),
      ]);
    // The control: without a card number these very calls are taken, so
    // a refusal below is for the card number and nothing else.
    const clean = await calls("us", (i) => `clean-key-${i}`, "pm_demo_a2");
    clean.slice(0, 7).forEach((r, i) => {
      expect(r, `control #${i}`).toMatchObject({ ok: true });
    });
    for (const [n, f] of FORMS.entries()) {
      const inText = await calls(f, (i) => `text-${n}-key-${i}`, f);
      const asKey = await calls("us", () => f, "pm_demo_a2");
      // Text places, then the card reference places.
      for (const i of [0, 1, 2, 3, 4, 7]) {
        expect(inText[i], `${f} text #${i}`).toMatchObject({ ok: false });
      }
      // Key places.
      for (const i of [0, 1, 2, 5, 6]) {
        expect(asKey[i], `${f} key #${i}`).toMatchObject({ ok: false });
      }
      expect(await p.readCharge(client, f)).toMatchObject({ ok: false });
      expect(inText[4]).toMatchObject({ code: "card-number-refused" });
    }
  });
});
