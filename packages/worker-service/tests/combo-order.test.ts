// The combined identity-and-website order (LEDGER 4rl, 4rq, 4ro): one
// concept for both services, each service's own rounds, no price, and
// either half standing alone. Pure over the records door and the two
// orders' states; the chat that fixes the concept is the marketing
// package's, run here as it files (its agent is a scripted stand-in,
// LEDGER 4sm). The live run is in combo-order-live.test.ts.
import { marketingMemoryStore } from "../../marketing/src/marketing";
import { describe, expect, it } from "vitest";
import { marketingClientArabicLines, marketingClientArabicShown }
  from "@payroll/contract";
import {
  marketingComboChat, type ComboAgentTurn,
} from "../../marketing/src/marketing/services/combo-chat";
import {
  comboNext, comboOfOrder, comboState, comboWords, directionFor,
  halvesOf, mayChange, openCombo, readCombo, roundsLeft, ROUNDS,
  SERVICE_OF, standsAlone, type Half,
} from "../src/combo-order";
import { memoryRecords } from "../src/records";
import type { OrderState } from "../src/types";

const C = "demo-bakery", ID = "combo-1", AT = "2026-12-20T09:00:00.000Z";
const SHOWN = [{ id: "c1-1", headline: "Warm morning",
  idea: "bread at sunrise" }, { id: "c1-2", headline: "Quiet craft",
  idea: "hands and flour" }];
const me = { kind: "client", id: "noor" } as const;
const BOTH = { logo: "o-l", website: "o-w" };

async function open(orders: Partial<Record<Half, string>> = BOTH) {
  const r = memoryRecords();
  const o = await openCombo(r, { client: C, id: ID, orders, at: AT });
  if (!o.ok) throw new Error(o.message);
  return r;
}
/** The chat as the host would run it over the service's records. */
function chatOf(r: ReturnType<typeof memoryRecords>,
  script: ComboAgentTurn[]) {
  let n = 0, t = 0;
  const chat = marketingComboChat({ records: r, tries: 1,
    ports: { store: marketingMemoryStore(),
      clock: { now: async () => ({ ok: true as const,
      instant: new Date(Date.UTC(2026, 11, 20, 9, 1, t++)).toISOString() })
    } } as never,
    agent: async () => script[Math.min(n++, script.length - 1)]! });
  return (words: string) => chat.reply(C, ID, words, me,
    { concepts: SHOWN, limits: { ...ROUNDS } });
}
const say = (s: string, x: Partial<ComboAgentTurn> = {}): ComboAgentTurn =>
  ({ say: s, ...x });
const read = async (r: ReturnType<typeof memoryRecords>) =>
  (await readCombo(r, C, ID))!;
async function fix(r: ReturnType<typeof memoryRecords>) {
  const go = chatOf(r, [say("Warm morning for both. Shall I go ahead?",
    { concept: "c1-1" }), say("It is set.", { confirmed: true })]);
  expect((await go("the first")).ok).toBe(true);
  expect((await go("yes")).ok).toBe(true);
}

describe("one order, one concept for both services", () => {
  it("holds the logo order and the website order, joined", async () => {
    const r = await open();
    const c = await read(r);
    expect(halvesOf(c)).toEqual(["logo", "website"]);
    expect(SERVICE_OF).toEqual({ logo: "logo-identity",
      website: "website" });
    expect(standsAlone(c)).toBe(false);
    expect((await comboOfOrder(r, C, "o-w"))?.id).toBe(ID);
  });
  it("fixes one concept and gives both services the same one",
    async () => {
      const r = await open();
      expect(directionFor(await read(r), "logo")).toBeNull();
      await fix(r);
      const c = await read(r);
      const logo = directionFor(c, "logo"), site = directionFor(c, "website");
      expect(logo).toMatchObject({ id: "c1-1", headline: "Warm morning" });
      expect(site).toEqual(logo);
    });
  it("refuses a second concept; the first stays", async () => {
    const r = await open();
    await fix(r);
    const go = chatOf(r, [say("Quiet craft for both. Shall I go ahead?",
      { concept: "c1-2" })]);
    expect((await go("the other")).ok).toBe(false);
    expect(directionFor(await read(r), "website")!.id).toBe("c1-1");
  });
  it("refuses an order already in another, or with no order", async () => {
    const r = await open();
    const again = await openCombo(r, { client: C, id: "combo-2",
      orders: { website: "o-w" }, at: AT });
    expect(again).toMatchObject({ ok: false, code: "in-another" });
    expect(await openCombo(r, { client: C, id: "combo-3", orders: {},
      at: AT })).toMatchObject({ ok: false, code: "no-order" });
    expect(await openCombo(r, { client: C, id: ID, orders: BOTH, at: AT }))
      .toMatchObject({ ok: false, code: "exists" });
  });
});

describe("each service keeps its own rounds (LEDGER 4rl)", () => {
  const ask = (r: ReturnType<typeof memoryRecords>, half: Half,
    text: string, matter: "taste" | "fact" = "taste") => {
    const go = chatOf(r, [say(`For your ${half}: ${text}. Shall I go `
      + "ahead?", { change: { half, matter, text } }),
    say("Noted.", { confirmed: true })]);
    return go("please").then(() => go("yes"));
  };
  it("counts the logo's taste changes against the logo only", async () => {
    const r = await open();
    await fix(r);
    await ask(r, "logo", "warmer colour");
    await ask(r, "logo", "thinner line");
    const c = await read(r);
    expect(roundsLeft(c, "logo")).toBe(0);
    expect(roundsLeft(c, "website")).toBe(ROUNDS.website);
    expect(mayChange(c, "logo", "taste")).toMatchObject({ ok: false,
      code: "rounds-used" });
    expect(mayChange(c, "website", "taste")).toEqual({ ok: true });
  });
  it("a fact of the client's own never uses a round", async () => {
    const r = await open();
    await fix(r);
    await ask(r, "website", "the name is Noor's", "fact");
    const c = await read(r);
    expect(roundsLeft(c, "website")).toBe(ROUNDS.website);
    expect(mayChange(c, "website", "fact")).toEqual({ ok: true });
    await ask(r, "website", "bigger photos");
    await ask(r, "website", "calmer layout");
    expect(mayChange(await read(r), "website", "fact"))
      .toEqual({ ok: true });
  });
  it("a change waits for the one concept", async () => {
    const c = await read(await open());
    expect(mayChange(c, "logo", "taste")).toMatchObject({ ok: false,
      code: "no-concept" });
  });
});

describe("either half can stand alone", () => {
  it("a logo-only order is its own order, with no concept step",
    async () => {
      const r = await open({ logo: "o-l" });
      const c = await read(r);
      expect(standsAlone(c)).toBe(true);
      const own: OrderState = { step: "pick", ahead: ["kit", "delivery"] };
      expect(comboState(c, { logo: own })).toEqual(own);
      expect(directionFor(c, "website")).toBeNull();
      expect(mayChange(c, "logo", "taste")).toEqual({ ok: true });
      expect(mayChange(c, "website", "taste")).toMatchObject({
        ok: false, code: "not-held" });
    });
  it("a website-only order is its own order too", async () => {
    const c = await read(await open({ website: "o-w" }));
    const own: OrderState = { step: "payment", ahead: ["delivery"] };
    expect(comboState(c, { website: own })).toEqual(own);
    expect(mayChange(c, "website", "taste")).toEqual({ ok: true });
  });
});

describe("where the combined order stands", () => {
  const st = (step: string, ahead: string[] = []): OrderState =>
    ({ step, ahead });
  it("the client's own first steps come first, in each service",
    async () => {
      const c = await read(await open());
      expect(comboState(c, { logo: st("payment"), website: st("intake") }))
        .toMatchObject({ step: "logo:payment" });
      expect(comboState(c, { logo: st("routes"), website: st("payment") }))
        .toMatchObject({ step: "website:payment" });
    });
  it("then the logo's concepts are made, then the one concept",
    async () => {
      const c = await read(await open());
      const making = comboState(c, { logo: st("routes", ["pick"]),
        website: st("website-concept") });
      expect(making.step).toBe("logo:routes");
      expect(making.ahead).toContain("concept");
      expect(comboState(c, { logo: st("pick"),
        website: st("website-concept") }).step).toBe("concept");
    });
  it("with the concept fixed each service runs its own steps",
    async () => {
      const r = await open();
      await fix(r);
      const c = await read(r);
      const s = comboState(c, { logo: st("kit"), website: st("website-build",
        ["approve"]) });
      expect(s.step).toBe("logo:kit");
      expect(s.ahead).toEqual(["website:website-build", "website:approve"]);
      expect(comboState(c, { logo: { step: "done", done: true },
        website: st("approve") }).step).toBe("website:approve");
      expect(comboState(c, { logo: { step: "done", done: true },
        website: { step: "done", done: true } }))
        .toEqual({ step: "done", done: true });
    });
  it("reads the state of each order through the host's door", async () => {
    const r = await open();
    const seen: string[] = [];
    const s = await comboNext(r, async (service, order) => {
      seen.push(`${service}:${order}`);
      return { step: service === "website" ? "intake" : "payment" };
    }, C, ID);
    expect(seen).toEqual(["logo-identity:o-l", "website:o-w"]);
    expect(s).toMatchObject({ step: "logo:payment" });
    expect(await comboNext(r, async () => ({ step: "x" }), C, "none"))
      .toMatchObject({ ok: false, code: "no-order" });
  });
});

describe("no price (LEDGER 4ro)", () => {
  const PRICE = new RegExp("\\b(aed|dirhams?|prices?|costs?|fees?|usd)\\b"
    + "|\\d\\s*aed|درهم|سعر|رسوم|تكلفة", "i");
  it("says none, and keeps none, in either language", async () => {
    const r = await open();
    await fix(r);
    const words = [comboWords.concept(), comboWords.fixed("Warm morning"),
      comboWords.roundsUsed("logo"), comboWords.roundsUsed("website")];
    for (const w of words) {
      expect(w.en).not.toMatch(PRICE);
      expect(w.ar).not.toMatch(PRICE);
      expect(w.en.length).toBeGreaterThan(10);
      // until the gate passes the group, the Arabic place holds English
      expect(marketingClientArabicShown("combo") ? /[\u0600-\u06ff]/
        .test(w.ar) : w.ar === w.en).toBe(true);
    }
    for (const l of marketingClientArabicLines("combo")) {
      expect(/[\u0600-\u06ff]/.test(l.ar)).toBe(true);
      expect(l.ar).not.toMatch(PRICE);
    }
    const kept = await r.list("combo-order");
    expect(JSON.stringify(kept)).not.toMatch(PRICE);
    expect(JSON.stringify(await r.list("combo-chat"))).not.toMatch(PRICE);
  });
});

// ---------------------------------------------------------------------
// The live run (LEDGER 4kg): one UAE bakery orders its logo and its
// website; both orders are real, signed up and paid on the production
// door (the host over its database, the signed payment event, the order
// unit and the jobs table). The makers and the seat that judges are the
// recorded stand-ins (4tr, 4ts) and the agents' words are scripted
// (4sm); no picture is made and nobody is contacted. COMBO_OUT keeps
// the printed story.

// the journeys' production wiring is loaded by a computed path: it is
// test wiring of the repository's root, not part of this package's types
/* eslint-disable @typescript-eslint/no-explicit-any */
type World = any;
