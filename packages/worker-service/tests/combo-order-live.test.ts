// The live run of the combined identity-and-website order (LEDGER 4kg),
// split from combo-order.test.ts to keep each file short: both services'
// real orders through the production door, then the combined layer.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
<<<<<<< HEAD
import { holding }
  from "../../marketing/tests/marketing/services/intake-chat-kit";
import {
  marketingIntakeChat, marketingMemoryStore, MARKETING_NO_LIST_SHOWN,
} from "../../marketing/src/marketing";
||||||| merged common ancestors
import { marketingIntakeChat } from "../../marketing/src/marketing";
=======
import { marketingIntakeChat } from "../../marketing/src/marketing";
import { allOf, STORY } from
  "../../marketing/tests/marketing/services/intake-chat-kit";
>>>>>>> origin/claude/w-fourth-join
import {
  DIFFERENCE, NEEDS, POSITION_ANSWERS, POSITIONING,
} from "../../marketing/tests/marketing/services/intake-positioning-fixture";
import { allOf } from
  "../../marketing/tests/marketing/services/intake-chat-kit";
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
  comboNext, comboWords, directionFor, mayChange, openCombo, readCombo,
  roundsLeft, ROUNDS,
} from "../src/combo-order";
import type { ServiceRecords } from "../src/records";

const C = "demo-bakery", ID = "combo-1", AT = "2026-12-20T09:00:00.000Z";
const SHOWN = [{ id: "c1-1", headline: "Warm morning",
  idea: "bread at sunrise" }, { id: "c1-2", headline: "Quiet craft",
  idea: "hands and flour" }];
const me = { kind: "client", id: "noor" } as const;
const BOTH = { logo: "o-l", website: "o-w" };
const say = (s: string, x: Partial<ComboAgentTurn> = {}): ComboAgentTurn =>
  ({ say: s, ...x });

const JOURNEYS = new URL("../../../tests/journeys/", import.meta.url)
  .pathname;
const journeys = async () => ({
  ...(await import(/* @vite-ignore */ `${JOURNEYS}world`) as any),
  ...(await import(/* @vite-ignore */ `${JOURNEYS}website-wire`) as any) });

// the world comes from the computed-path import: mirrors combo-order.test.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
type World = any;

const LIST = ["logo", "business cards", "email signature", "stamp"];
// an order in both languages prints these Arabic lines, so the client
// writes them before payment: nothing is translated for them
const ARABIC = { aboutAr: "كيك منزلي يخبز صباح كل يوم",
  servicesAr: "كيك حسب الطلب، كب كيك",
  addressAr: "فيلا ١٢، شارع ٤، مردف، دبي" };
const NAME = "Demo Bakery / مخبز ديمو";
const FLOOR = [{ field: "contact", value: "Noor, 0500000001" },
  { field: "offer", value: "Custom cakes for families in Dubai" },
  { field: "goal", value: "Win trust and look premium" },
  { field: "whyUs", value: "Baked the same morning" },
  { field: "feel", value: "warm, friendly, a little playful" },
  { field: "names", value: NAME }, { field: "legalName", value: NAME },
  { field: "usages", value: "Shop sign, boxes, Instagram" },
  { field: "language", value: "English" },
  { field: "approver", value: "Noor approves within a day" },
  { field: "files", value: "SVG and PNG" },
  { field: "launch", value: "Sunday 3 January" },
  { field: "licence", value: "Trade licence 1234567, Dubai" },
  { field: "services", value: "Custom cakes, Cupcakes" },
  ...Object.entries({ ...ARABIC, ...POSITION_ANSWERS })
    .map(([field, value]) => ({ field, value }))];
const FOOD = { id: "food-drink", words: "A home bakery with custom cakes" };

/** The logo form, to the signed intake (the agent's turns scripted). */
async function logoForm(w: World, client: string, order: string) {
  const turns = [{ say: "What do you do?" }, { say: "Which feelings?",
    sector: FOOD }, { say: "Where will the logo be used?" },
  { say: `We deliver: ${LIST.join(", ")}. ${DIFFERENCE}. Shall I send?`,
    floor: allOf("logo-identity", FLOOR), positioning: POSITIONING,
    brief: [{ heading: "The business", text: "A home bakery in Dubai." }],
    deliverables: LIST, benchmarks: [], sector: FOOD,
    assets: { copy: false, photos: false, logo: false },
    needs: NEEDS, ready: true }];
  let n = 0;
  const chat = marketingIntakeChat({ ports: w.h.ports as never,
<<<<<<< HEAD
    // the form's consent lines stand as ones the client agreed earlier
    agent: holding(async () =>
      turns[Math.min(n++, turns.length - 1)] as never),
    reviewer: async () => ({ enough: true, gaps: [] }) });
||||||| merged common ancestors
    agent: async () => turns[Math.min(n++, turns.length - 1)] as never,
    reviewer: async () => ({ enough: true, gaps: [] }) });
=======
    agent: async () => turns[Math.min(n++, turns.length - 1)] as never,
    reviewer: async (i) => ({ enough: true, gaps: [], lines:
      (i.lines ?? []).map((l) => ({ field: l.field, whole: true })) }) });
>>>>>>> origin/claude/w-fourth-join
  const ref = `${client}/logo-identity`;
  await chat.start({ client, order, service: "logo-identity" });
  for (const x of ["We bake custom cakes.", "Warm, friendly, playful.",
<<<<<<< HEAD
    "Shop sign, boxes and Instagram.",
    [NAME, ...Object.values(ARABIC)].join("\n")]) await chat.reply(ref, x);
  // no page here: the test declares that it shows no list
  await chat.confirm(ref, "Confirmed", false, MARKETING_NO_LIST_SHOWN);
||||||| merged common ancestors
    "Shop sign, boxes and Instagram."]) await chat.reply(ref, x);
  await chat.confirm(ref, "Confirmed");
=======
    `Shop sign, boxes and Instagram. ${STORY}`]) await chat.reply(ref, x);
  await chat.confirm(ref, "Confirmed");
>>>>>>> origin/claude/w-fourth-join
  const hand = await chat.handOver(ref);
  if (!hand.ok) throw new Error(JSON.stringify(hand));
}

// the currency as a word of its own or beside a whole figure; the same
// letters inside a random id are not money
const EDGE = "[\\p{L}\\p{N}]";
const FIGURE = "\\d[\\d,.]*";
const MONEY = new RegExp(`price|درهم|(?<!${EDGE})(?:AED(?!${EDGE})`
  + `|AED ?${FIGURE}(?!${EDGE})|${FIGURE} ?AED(?!${EDGE}))`, "iu");

describe("the money check", () => {
  it("finds the currency, not letters in an id", () => {
    for (const s of ["AED 40", "40 AED", "AED40", "40aed.", "in AED,",
      "1,200.50 AED", "the price", "١٠ درهم"]) expect(s).toMatch(MONEY);
    for (const s of ["demo-bakery-aed6a0-2026-12-20-45d", "order 3aed9f",
      "f12aed-1"]) expect(s).not.toMatch(MONEY);
  });
});

describe("live run: one bakery orders its logo and its website", () => {
  it("one order, one concept, each service its own rounds", async () => {
    // the kept logo zips go to a temporary folder, never the repository
    process.env["MARKETING_ZIPS_DIR"] = fs.mkdtempSync(path.join(
      os.tmpdir(), "combo-zips-"));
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
    // two orders in one basket: each interview worked out its own needs
    const talks = await w.h.ports.store.list(client, "intake-chat");
    type Talk = { record: { service: string; needs?: unknown[] } };
    expect(talks.ok && talks.records.map((r: Talk) => [r.record.service,
      Boolean(r.record.needs?.length)]).sort()).toEqual(
      [["logo-identity", true], ["website", true]]);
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
        ports: { store: marketingMemoryStore(),
      clock: { now: async () => ({ ok: true as const,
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
    expect(JSON.stringify(story)).not.toMatch(MONEY);
    if (process.env["COMBO_OUT"]) {
      fs.writeFileSync(process.env["COMBO_OUT"], `${story.join("\n")}\n`);
    }
  }, 240_000);
});

const read1 = async (r: ServiceRecords, client: string) =>
  (await readCombo(r, client, "combo-1"))!;
