// The combined identity-and-website order (LEDGER 4rl, 4rq, 4ro): one
// concept for both services, each service's own rounds, no price, and
// either half standing alone. Pure over the records door and the two
// orders' states; the chat that fixes the concept is the marketing
// package's, run here as it files (its agent is a scripted stand-in,
// LEDGER 4sm). The live run is at the foot of this file.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingIntakeChat } from "../../marketing/src/marketing";
import { pgRecords } from "../../host-prod/src/kv";
import { jobsEnv } from "../../host-prod/src/runner-steps";
import {
  logoAct, logoEvents, logoWorkOf, runJobs, type JobEnv,
} from "../src";
import { logoState } from "../src/logo-order";
import {
  marketingComboChat, type ComboAgentTurn,
} from "../../marketing/src/marketing/services/combo-chat";
import {
  comboNext, comboOfOrder, comboState, comboWords, directionFor,
  halvesOf, mayChange, openCombo, readCombo, roundsLeft, ROUNDS,
  SERVICE_OF, standsAlone, type ComboOrder, type Half,
} from "../src/combo-order";
import { memoryRecords, type ServiceRecords } from "../src/records";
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
    ports: { clock: { now: async () => ({ ok: true as const,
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
      expect(/[\u0600-\u06ff]/.test(w.ar)).toBe(true);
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
const JOURNEYS = new URL("../../../tests/journeys/", import.meta.url)
  .pathname;
const journeys = async () => ({
  ...(await import(/* @vite-ignore */ `${JOURNEYS}world`) as any),
  ...(await import(/* @vite-ignore */ `${JOURNEYS}website-wire`) as any) });

const LIST = ["logo", "business cards", "email signature", "stamp"];
const FLOOR = [{ field: "contact", value: "Noor, 0500000001" },
  { field: "offer", value: "Custom cakes for families in Dubai" },
  { field: "goal", value: "Win trust and look premium" },
  { field: "whyUs", value: "Baked the same morning" },
  { field: "feel", value: "warm, friendly, a little playful" },
  { field: "names", value: "Demo Bakery" },
  { field: "usages", value: "Shop sign, boxes, Instagram" },
  { field: "language", value: "English and Arabic" },
  { field: "approver", value: "Noor approves within a day" },
  { field: "files", value: "SVG and PNG" },
  { field: "launch", value: "Sunday 3 January" },
  { field: "licence", value: "Trade licence 1234567, Dubai" }];
const FOOD = { id: "food-drink", words: "A home bakery with custom cakes" };

/** The logo form, to the signed intake (the agent's turns scripted). */
async function logoForm(w: World, client: string, order: string) {
  const turns = [{ say: "What do you do?" }, { say: "Which feelings?",
    sector: FOOD }, { say: "Where will the logo be used?" },
  { say: `We deliver: ${LIST.join(", ")}. Shall I send?`, floor: FLOOR,
    brief: [{ heading: "The business", text: "A home bakery in Dubai." }],
    deliverables: LIST, benchmarks: [], sector: FOOD,
    assets: { copy: false, photos: false, logo: false },
    directionPick: "refined-wordmark", ready: true }];
  let n = 0;
  const chat = marketingIntakeChat({ ports: w.h.ports as never,
    agent: async () => turns[Math.min(n++, turns.length - 1)] as never,
    reviewer: async () => ({ enough: true, gaps: [] }) });
  const ref = `${client}/logo-identity`;
  await chat.start({ client, order, service: "logo-identity" });
  for (const x of ["We bake custom cakes.", "Warm, friendly, playful.",
    "Shop sign, boxes and Instagram."]) await chat.reply(ref, x);
  await chat.confirm(ref, "Confirmed");
  const hand = await chat.handOver(ref);
  if (!hand.ok) throw new Error(JSON.stringify(hand));
}

describe("live run: one bakery orders its logo and its website", () => {
  it("one order, one concept, each service its own rounds", async () => {
    const story: string[] = [];
    const tell = (s: string) => story.push(s);
    const { world, signUp, payAndStart, briefChat } = await journeys();
    const w = await world({ freshSessions: true });
    const rec = pgRecords(w.db, w.h.time.iso);
    // 1. sign-up, then the logo order, form and payment (production door)
    const up = await signUp(w, "logo-identity");
    const { client } = up;
    const logo = up.order!;
    tell(`sign-up by e-mail code; logo order ${logo.id}`);
    await logoForm(w, client, logo.id);
    await payAndStart(w, { did: () => undefined },
      { client, order: logo, job: up.job! });
    // 2. the website order of the same client, form and payment
    const more = await w.s.flow.choose(client, "standard",
      { start: "2026-12-21", days: 45 }, "website");
    if (!more.ok) throw new Error(more.message);
    const site = more.order;
    const filed = await briefChat(w, client, site.id, "en");
    expect(filed.handed.ok).toBe(true);
    await payAndStart(w, { did: () => undefined },
      { client, order: site, job: more.job! });
    tell(`website order ${site.id}, paid by a signed event as well`);
    // 3. joined: one combined order holds the two real orders
    const opened = await openCombo(rec, { client, id: "combo-1",
      orders: { logo: logo.id, website: site.id },
      at: w.h.time.iso() });
    expect(opened.ok).toBe(true);
    const ev = logoEvents(rec);
    const read = async (service: string, order: string) => {
      if (service === "website") {
        // the order book says paid; the website machine itself is not run
        // past its start unit on the production door (the base breaks
        // WL-1 and WL-4 of tests/journeys/website-launch.test.ts), so its
        // own first step after payment stands for its state
        const o = await w.s.book.order(client, order);
        return { step: o?.state === "paid" ? "council-record" : "payment" };
      }
      return logoState(await ev.list(client, order), w.h.time.iso());
    };
    const at0 = await comboNext(rec, read, client, "combo-1");
    tell(`combined order opened over both orders; it asks for ${
      (at0 as { step: string }).step}: ${comboWords.concept().en}`);
    expect(at0).toMatchObject({ step: "concept" });
    // 4. the logo's five concepts are the ones shown; the client chooses
    // one, once, for both services
    const work = await logoWorkOf(rec, client, logo.id);
    const shown = work.sets[0]!.concepts.map((c) => ({ id: c.id,
      headline: c.name, idea: c.note }));
    expect(shown).toHaveLength(5);
    await rec.put("combo-shown", `${client}/combo-1`, shown);
    const head = shown[1]!.headline;
    const go = (turns: ComboAgentTurn[]) => {
      let n = 0, t = 0;
      return marketingComboChat({ records: rec as never, tries: 1,
        ports: { clock: { now: async () => ({ ok: true as const,
          instant: new Date(Date.parse(w.h.time.iso()) + 1000 * t++)
            .toISOString() }) } } as never,
        agent: async () => turns[Math.min(n++, turns.length - 1)]! });
    };
    const talk = (c: ReturnType<typeof go>, words: string) =>
      c.reply(client, "combo-1", words, me,
        { concepts: shown, limits: { ...ROUNDS } });
    const c1 = go([say(`${head} for your logo and your website. Shall I `
      + "go ahead?", { concept: shown[1]!.id }), say("It is set.",
      { confirmed: true })]);
    await talk(c1, "I like the second");
    await talk(c1, "yes");
    const fixedC = await read1(rec, client);
    expect(directionFor(fixedC, "logo")).toEqual(directionFor(fixedC,
      "website"));
    tell(`one concept fixed for both: ${head} (${shown[1]!.id}); logo and `
      + `website direction are the same: ${directionFor(fixedC, "website")
        ?.id}`);
    // the host hands the concept to the logo order as its pick
    const env = jobsEnv(w.h, w.wiring, "journey") as unknown as JobEnv;
    const t0 = w.clock();
    const at = (min: number) => { w.clock.set(t0 + min * 60_000);
      return w.h.time.iso(); };
    expect(await logoAct(env, ev, client, logo.id,
      { kind: "pick", concept: directionFor(fixedC, "logo")!.id }, at(1)))
      .toEqual({ ok: true });
    await runJobs(env, client, at(8));
    await runJobs(env, client, at(9));
    tell(`logo order picked the same concept; now ${JSON.stringify(
      await comboNext(rec, read, client, "combo-1"))}`);
    // 5. the logo's two rounds are used; the website keeps its own
    const asks = ["warmer colour", "thinner line"];
    for (const [i, text] of asks.entries()) {
      const c = go([say(`For your logo: ${text}. Shall I go ahead?`,
        { change: { half: "logo", matter: "taste", text } }),
      say("Noted.", { confirmed: true })]);
      await talk(c, text); await talk(c, "yes");
      expect(await logoAct(env, ev, client, logo.id, { kind: "change",
        piece: "logo", text }, at(10 + i))).toEqual({ ok: true });
      await runJobs(env, client, at(11 + i));
    }
    const third = await logoAct(env, ev, client, logo.id,
      { kind: "change", piece: "logo", text: "a third" }, at(14));
    expect(third).toMatchObject({ ok: false, code: "no-more-rounds" });
    const after = await read1(rec, client);
    expect(mayChange(after, "logo", "taste")).toMatchObject({ ok: false,
      code: "rounds-used" });
    expect(mayChange(after, "website", "taste")).toEqual({ ok: true });
    tell(`logo rounds: ${roundsLeft(after, "logo")} left (the logo order `
      + `says: ${(third as { message: string }).message}); website `
      + `rounds: ${roundsLeft(after, "website")} left`);
    tell(`combined order now ${JSON.stringify(await comboNext(rec, read,
      client, "combo-1"))}`);
    tell(`the client's lines: ${comboWords.fixed(head).en} | `
      + comboWords.roundsUsed("logo").en);
    expect(JSON.stringify(story)).not.toMatch(/AED|price|درهم/i);
    if (process.env["COMBO_OUT"]) {
      fs.writeFileSync(process.env["COMBO_OUT"], `${story.join("\n")}\n`);
    }
  }, 240_000);
});

const read1 = async (r: ServiceRecords, client: string) =>
  (await readCombo(r, client, "combo-1"))!;
