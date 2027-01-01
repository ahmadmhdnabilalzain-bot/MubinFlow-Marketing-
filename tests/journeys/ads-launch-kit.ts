// What the ads launch walk shares (W-LAUNCH-ADS): the recorded ad
// platforms, the recorded readers and maker, the brief chat, the
// plan approval, and the client's-eye helpers. Nothing here reaches a
// real account: every outside call is logged and answered by hand.
import { expect } from "vitest";
import { type AdsSeams } from "../../packages/host-prod/src";
import {
  marketingIntakeChat, MARKETING_NO_LIST_SHOWN,
} from "../../packages/marketing/src/marketing";
import {
  queuedMessages, standInCreatives, type AdsPlatform, type JobEnv,
} from "../../packages/worker-service/src";
import type {
  preflightMaker,
} from "../../packages/worker-service/src/ads-preflight";
import { chatFormsPort } from
  "../../packages/host-prod/src/chat-forms";
import { pointedRead } from "../../tools/lib/points-testkit.mjs";
import { ARABIC, type Lang } from "./kit";
import type { World } from "./world";
import { wholeTurn } from
"../../packages/marketing/tests/marketing/services/intake-positioning-fixture";
import { allOf, holding, opening, heldReviewer }
  from "../../packages/marketing/tests/marketing/services/intake-chat-kit";
import { logoFile, named } from "./signed-intake";
import { LICENCE } from
  "../../packages/marketing/tests/marketing/services/true-answers";

export const PLATFORMS: AdsPlatform[] = ["meta", "tiktok", "google"];
export const DAY = 864e5, D0 = Date.UTC(2026, 11, 21);
export const story: string[] = [];
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Recorded platforms: nothing leaves; every call is logged. */
export function platforms() {
  const log: string[] = [], spend = new Map<string, number>();
  const linked = [] as { platform: AdsPlatform; accountId: string;
    username: string; owned: boolean }[];
  const writer = (x: AdsPlatform) => ({
    build: async (_c: string, _o: string, p: { dailyAed: number;
      totalAed: number }) => { log.push(`build ${x}`);
      return { ok: true as const, built: { platform: x, status: "paused" as
        const, campaignId: `cmp-${x}`, dailyAed: p.dailyAed,
      totalAed: p.totalAed } }; },
    start: async () => { log.push(`start ${x}`); } });
  const seams: AdsSeams = {
    accounts: { linked: async () => linked,
      connectUrl: async (_c, _o, p) => `https://connect.example.test/${p}` },
    writers: Object.fromEntries(PLATFORMS.map((x) => [x, writer(x)])),
    run: { spend: async (_c, _o, x, _id, day) => ({
      spentAed: spend.get(`${x} ${day}`) ?? 0, results: 1 }),
    pause: async (_c, _o, x) => { log.push(`pause ${x}`); },
    totals: async (_c, _o, x, from, to) => {
      let spendAed = 0;
      for (const [k, v] of spend) {
        const [p, d] = k.split(" ");
        if (p === x && d! >= from && d! <= to) spendAed += v;
      }
      const old = to < "2026-12-21";
      return { spendAed, reach: old ? 800 : 800 + spendAed * 6,
        clicks: old ? 30 : 30 + spendAed / 4,
        results: old ? 3 : 3 + spendAed / 90 };
    } } };
  const setSpend = (from: number, to: number, aed: number) => {
    for (let i = from; i <= to; i++) for (const x of PLATFORMS) {
      spend.set(`${x} ${iso(D0 + i * DAY)}`, aed);
    }
  };
  return { seams, log, linked, setSpend };
}

/** What each seat of the ad's talk says, asked about the claim it could
 * not settle. A ruling never lifts the claims gate. */
const TALK: [RegExp, string][] = [
  [/^You are the manager/, "Hold the line that promises the best bread; "
    + "show the client the ads that claim nothing."],
  [/^You (write|read) paid/, "I accept the ruling: the promising line "
    + "stays held and the other ads go to the client."]];

/** The readers' stand-in: an ad that promises results fails the gate. */
export const reader: Parameters<typeof preflightMaker>[2] = pointedRead(
  async (q) => ({
  verdict: q.question.startsWith("Does the ad promise")
    && /guaranteed|مضمون/.test(q.material) ? "stop" : "clear",
  why: TALK.find(([seat]) => seat.test(q.role))?.[1] ?? "recorded reader",
  costMicros: 0 }));

/** A maker with two Meta ads, one of them making a claim. */
export const maker: Parameters<typeof preflightMaker>[1] = async (c, o,
  plan) => [...await standInCreatives(c, o, plan),
  { id: "cr-meta-b", platform: "meta", text: { en: "Guaranteed best "
    + "bread in Dubai.", ar: "أفضل خبز مضمون في دبي." } }];

export const said = async (env: JobEnv, client: string, lang: Lang,
  part: string) => (await queuedMessages(env.records, client))
  .find((x) => x.key.includes(part))?.[lang];

export const note = (lang: Lang, step: string, seen: string) => {
  story.push(`[${lang}] ${step}: ${seen.replace(/\s+/g, " ")}`);
};

/** What the client reads must be in the walk's language. */
export function reads(lang: Lang, step: string, text: string | undefined) {
  expect(text, `${lang} ${step}: the client was told nothing`).toBeTruthy();
  expect(ARABIC.test(text!), `${lang} ${step}: wrong script`)
    .toBe(lang === "ar");
  note(lang, step, text!);
}

export const formOf = (lang: Lang) => ({ platforms: PLATFORMS.map(
  (platform) => ({ platform, adAccount: null })), goal: "visits",
emirates: ["dubai", "sharjah"],
languages: lang === "en" ? ["english"]
  : ["modern-standard-arabic", "emirati-arabic"],
monthlyAdBudgetAed: 18000,
accounts: { "meta-page": "yes", "tiktok-identity": "yes" } });

const FLOOR = [["contact", "Noor, 0500000001"], ["offer", "Custom cakes "
  + "for families in Dubai"], ["goal", "Enquiries by message, AED 40 each"],
["whyUs", "Baked the same morning"], ["feel", "warm and friendly"],
["channels", "Instagram, TikTok, Google"], ["budget", "AED 18000 a month"],
["audience", "Families in Dubai and Sharjah"], ["language", "English "
  + "and Arabic"], ["destination", "WhatsApp"], ["access", "Admin held"],
["launch", "Monday 21 December"],
["licence", LICENCE]].map(([field, value]) => ({ field, value }));
const DELIVER = ["3 platforms, your ad budget of AED 18000 a month, paid "
  + "to the platforms", "ads shown first"];

/** The brief chat, for real, over the production store; the agent's
 * turns are recorded. Returns the chat's answers. */
export async function briefChat(w: World, client: string, order: string,
  kept: () => Promise<{ adBudget: { monthlyAed: number } } | undefined>,
  lang: Lang) {
  const sector = { words: "A home bakery selling custom cakes.",
    id: "food-drink" };
  const floor = allOf("paid-social", FLOOR);
  const turns = [{ say: "What do you do?" }, { say: "Which platforms?",
    sector }, { say: `We deliver: ${DELIVER.join(", ")}. Shall I send?`,
    floor,
    brief: [{ heading: "The business", text: "A home "
      + "bakery in Dubai." }], deliverables: DELIVER, sector,
    benchmarks: [{ handle: "@flourandfig", platform: "instagram",
      like: "warm close photos" }], assets: { copy: false, photos: true,
      logo: true }, orderForm: formOf(lang), ready: true }];
  let n = 0;
  const chat = marketingIntakeChat({ ports: w.h.ports as never,
    form: async () => [`AED ${(await kept())!.adBudget.monthlyAed} a month`],
    // consent lines stand as ones the client agreed earlier
    agent: opening(holding(async (i) => named(wholeTurn(
      turns[Math.min(n++, 2)] as never), i))),
    // their yes to the list is also their yes to the budget on the form
    reviewer: heldReviewer, forms: chatFormsPort(w.h) });
  const st = await chat.start({ client, order, service: "paid-social" });
  const ref = `${client}/paid-social`;
  await chat.reply(ref, "We bake cakes.");
  // an answer is kept only where the client's own words hold it
  // their logo goes with it, as a client sends it
  const a = await chat.upload(ref, [logoFile()], "Meta, TikTok, Google. "
    + `I like @flourandfig. ${floor.map((f) => f.value).join(". ")}`);
  const b = await chat.reply(ref, "Yes, send it.");
  // the client's own yes to the list: the till waits for it (5dp)
  // no page here: the test declares that it shows no list
  const yes = await chat.confirm(ref, "yes", false,
    MARKETING_NO_LIST_SHOWN);
  if (!yes.ok) throw new Error(yes.message);
  // as the app does: the signed intake is filed
  const hand = await chat.handOver(ref);
  if (!hand.ok) throw new Error(hand.message);
  return { st, a, b };
}
