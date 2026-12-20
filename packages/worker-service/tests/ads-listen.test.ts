// rv-ads-listen: the weekly listening digest of the ads order. The
// collector door and the labeller are recorded stand-ins (4sm, 4uo):
// one fixture week of public mentions in English and Arabic goes through
// the order step; nothing is sent to anyone but the client's own digest.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  testQuery, testSentiment, type QueryHit, type SentimentPost,
} from "@payroll/marketing-listening";
import {
  adsListenJobs, digestWords, lastWeek, LISTEN, setupProblems,
  type BrandSearch, type DigestRecord, type Feeling, type ListenDeps,
  type ListenSetup, type Mention,
} from "../src/ads-listen";
import { plainProblems } from "../src/client-messages";
import { C, ORDER, rig, START } from "./ads-kit";

const KEY = `${C}/${ORDER}`;
const OWN = "Demo Bakery", A = "Rival Cafe", B = "Rival Bakehouse";
const BASE = { n: 0, queryVersion: "v1", from: "2026-12-01",
  to: "2026-12-07", source: "recorded collector", mix: {} };

const hits = (relevant: number): QueryHit[] => Array.from({ length: 100 },
  (_, i) => ({ id: `h${i}`, relevant: i < relevant,
    draw: i % 2 ? "newest" as const : "random" as const,
    lang: i % 3 ? "ar" : "en" }));
type Cell = [Feeling, Feeling, number];
const posts = (cells: Cell[]): SentimentPost[] => cells.flatMap(
  ([ref, tool, n]) => Array.from({ length: n }, (_, i) => ({
    id: `${ref}${tool}${i}`, labellerA: ref, labellerB: ref,
    reference: ref, tool, stratum: "msa" })));
const PASS: Cell[] = [["positive", "positive", 55], ["positive", "negative",
  5], ["positive", "neutral", 5], ["negative", "positive", 5],
["negative", "negative", 45], ["negative", "neutral", 10],
["neutral", "positive", 5], ["neutral", "negative", 5],
["neutral", "neutral", 65]];
const HAND: Cell[] = [["positive", "positive", 44], ["positive", "negative",
  4], ["positive", "neutral", 12], ["negative", "positive", 6],
["negative", "negative", 36], ["negative", "neutral", 13],
["neutral", "positive", 10], ["neutral", "negative", 9],
["neutral", "neutral", 66]];
const WORST: Cell[] = [["positive", "negative", 40],
  ["negative", "positive", 40], ["neutral", "neutral", 40],
  ["positive", "positive", 20], ["negative", "negative", 20],
  ["neutral", "positive", 40]];

const SENT = (cells: Cell[]) => testSentiment(posts(cells), BASE);
const search = (brand: string, own: boolean, pass = true): BrandSearch =>
  ({ brand, own, version: "v1", terms: { en: [brand],
    ar: [brand === OWN ? "مخبز المثال" : `${brand} عربي`] },
  test: testQuery(hits(pass ? 85 : 50), BASE) });

const M = (id: string, brand: string, day: string, lang: "en" | "ar",
  text: string, o: Partial<Mention> = {}): Mention => ({ id, brand, lang,
  at: `${day}T08:00:00.000Z`, text, repost: false, visibility: "public",
  ...o });
/** The fixture week, Monday 7 to Sunday 13 December 2026. */
const WEEK1: Mention[] = [
  M("o1", OWN, "2026-12-07", "en", "love the sourdough"),
  M("o2", OWN, "2026-12-08", "en", "late delivery again"),
  M("o3", OWN, "2026-12-09", "en", "new branch in Dubai Marina"),
  M("o4", OWN, "2026-12-10", "ar", "أحب خبزهم الطازج"),
  M("o5", OWN, "2026-12-11", "ar", "التوصيل سيء"),
  M("o6", OWN, "2026-12-12", "ar", "افتتاح فرع جديد في دبي"),
  M("o7", OWN, "2026-12-09", "en", "love the sourdough", { repost: true }),
  M("o8", OWN, "2026-12-10", "ar", "رسالة خاصة", { visibility: "private" }),
  M("o9", OWN, "2026-12-14", "en", "next week, not this one"),
  M("a1", A, "2026-12-08", "en", "good coffee"),
  M("a2", A, "2026-12-09", "ar", "قهوة جيدة"),
  M("a3", A, "2026-12-13", "ar", "عرض جديد"),
  M("b1", B, "2026-12-10", "en", "fresh bread"),
];
const feel = (m: Mention): Feeling => /love|أحب/.test(m.text) ? "positive"
  : /late|سيء/.test(m.text) ? "negative" : "neutral";

type Opt = { items?: Mention[]; searches?: BrandSearch[];
  sentiment?: ListenSetup["sentiment"]; crossLang?: boolean };

/** The order running, the collector door and the setup, recorded. */
async function seeded(o: Opt = {}) {
  const r = rig();
  await r.pay();
  await r.records.put("ads-order", KEY, { step: "running", since: START,
    linked: [], asked: [], creatives: {}, reminded: [], seenActs: [],
    failures: {}, held: {}, built: {}, launched: {} });
  const st = { items: o.items ?? WEEK1, reads: [] as string[],
    labelled: 0, fail: false };
  const setup: ListenSetup = { searches: o.searches ?? [search(OWN, true),
    search(A, false), search(B, false)],
  sentiment: "sentiment" in o ? o.sentiment! : SENT(PASS),
  source: "recorded collector" };
  const d: ListenDeps = { setup: async () => setup,
    label: async (m) => { st.labelled++; return feel(m); },
    door: { read: async (s) => {
      st.reads.push(`${s.brand}|${s.lang}|${s.text}`);
      if (st.fail) throw new Error("no answer");
      return st.items.filter((m) => m.brand === s.brand
        && (o.crossLang || m.lang === s.lang));
    } } };
  const spy = { replies: 0 };
  const guard = (k: string) => () => { spy.replies++; throw new Error(k); };
  r.ports.replies = { inbox: guard("inbox") as never,
    send: guard("send") as never, draft: guard("draft") as never };
  const jobs = (when: string) => adsListenJobs(r.e, r.ports, d, C, when);
  const rec = (from: string) => r.records.get<DigestRecord>(LISTEN,
    `${KEY}/${from}`);
  const digest = async () => (await r.msgs()).find((m) =>
    m.en.includes("listening digest"))!;
  return { ...r, st, setup, d, spy, jobs, rec, digest };
}
const MON1 = "2026-12-14T06:00:00.000Z";

describe("the weekly listening digest", () => {
  it("reads the last whole Gulf week, Monday to Sunday", () => {
    expect(lastWeek(MON1)).toEqual({ from: "2026-12-07",
      to: "2026-12-13" });
    expect(lastWeek("2026-12-13T21:00:00.000Z")).toEqual({
      from: "2026-12-07", to: "2026-12-13" });
    expect(lastWeek("2026-12-13T19:00:00.000Z")).toEqual({
      from: "2026-11-30", to: "2026-12-06" });
  });
  it("reads each brand in English and in Arabic, public only",
    async () => {
      const r = await seeded();
      expect(await r.jobs(MON1)).toEqual([{ job: `ads-listen:${ORDER}`,
        slot: "2026-12-07", state: "done" }]);
      expect(r.st.reads).toHaveLength(6);
      expect(r.st.reads).toContain(`${OWN}|en|"${OWN}"`);
      expect(r.st.reads).toContain(`${OWN}|ar|"مخبز المثال"`);
      const rec = (await r.rec("2026-12-07"))!;
      expect(rec.counted).toBe(10);
      expect(rec.reposts).toBe(1);
      expect(rec.dropped).toBe(1);
      expect(rec.mix).toEqual({ ar: 5, en: 5 });
    });
  it("counts share of voice over originals, reposts apart", async () => {
    const r = await seeded();
    await r.jobs(MON1);
    const v = (await r.rec("2026-12-07"))!.voice;
    expect(v.ok).toBe(true);
    expect(v.rows.map((x) => [x.brand, x.share.value, x.reposts]))
      .toEqual([[OWN, 0.6, 1], [A, 0.3, 0], [B, 0.1, 0]]);
    expect(v.rows[0]!.share.base).toMatchObject({ n: 10,
      from: "2026-12-07", to: "2026-12-13", source: "recorded collector" });
  });
  it("counts a mention found by both searches once", async () => {
    const r = await seeded({ crossLang: true });
    await r.jobs(MON1);
    expect((await r.rec("2026-12-07"))!.counted).toBe(10);
  });
  it("tells the client once, in both languages, plainly", async () => {
    const r = await seeded();
    await r.jobs(MON1);
    expect(await r.jobs("2026-12-14T15:00:00.000Z")).toEqual([]);
    const all = (await r.msgs()).filter((m) =>
      m.en.includes("listening digest"));
    expect(all).toHaveLength(1);
    const m = all[0]!;
    expect(m.en).toContain("We found 10 public mentions");
    expect(m.en).toContain("(5 English, 5 Arabic)");
    expect(m.en).toContain(`Share of voice over 10 public posts: ${OWN} `
      + `60%, ${A} 30%, ${B} 10%.`);
    expect(m.en).toContain("not every mention");
    expect(m.ar).toContain("ملخص الاستماع الأسبوعي");
    expect(m.ar).toContain(`${OWN} 60%`);
    expect(plainProblems(m.en)).toEqual([]);
    expect(plainProblems(m.ar)).toEqual([]);
    expect(m.en).not.toMatch(/AED|\bfees?\b|price|guarantee|because of/i);
  });
  it("sends no reply: the replies door is never touched", async () => {
    const r = await seeded();
    await r.jobs(MON1);
    expect(r.spy.replies).toBe(0);
    const src = readFileSync(new URL("../src/ads-listen.ts",
      import.meta.url), "utf8");
    expect(src).not.toMatch(/\.replies\b|\.send\(|\.draft\(|\.inbox\(/);
  });
  it("is not made before the order runs, or after it closes",
    async () => {
      const r = await seeded();
      await r.records.put("ads-order", KEY, { step: "build" });
      expect(await r.jobs(MON1)).toEqual([]);
      await r.records.put("ads-order", KEY, { step: "running" });
      await r.records.put("ads-order-config", KEY, { paid: true,
        paidAt: START, closed: true });
      expect(await r.jobs(MON1)).toEqual([]);
      expect(r.st.reads).toEqual([]);
    });
  it("makes no digest for a week that ended before the order began",
    async () => {
      const r = await seeded();
      expect(await r.jobs("2026-12-01T06:00:00.000Z")).toEqual([]);
    });
  it("leaves no record when a read fails; the next pass tries again",
    async () => {
      const r = await seeded();
      r.st.fail = true;
      expect((await r.jobs(MON1))[0]!.state).toBe("retrying");
      expect(await r.rec("2026-12-07")).toBeUndefined();
      expect((await r.msgs()).filter((m) =>
        m.en.includes("listening digest"))).toEqual([]);
      r.st.fail = false;
      expect((await r.jobs("2026-12-15T06:00:00.000Z"))[0]!.state)
        .toBe("done");
    });
  it("says plainly when nothing was found", async () => {
    const r = await seeded({ items: [] });
    await r.jobs(MON1);
    expect((await r.digest()).en).toContain("no public mentions");
    expect((await r.digest()).en).not.toMatch(/NaN|Infinity|0%/);
  });
});

describe("sentiment is shown only as far as it earned", () => {
  it("a passed tool gives the split", async () => {
    const r = await seeded();
    await r.jobs(MON1);
    expect((await r.digest()).en).toContain("2 positive, 2 negative, "
      + "2 neutral.");
    expect((await r.rec("2026-12-07"))!.feeling.mode).toBe("split");
  });
  it("a conditional tool gives the split marked read by hand",
    async () => {
      expect(SENT(HAND).verdict).toBe("conditional");
      const r = await seeded({ sentiment: SENT(HAND) });
      await r.jobs(MON1);
      expect((await r.digest()).en).toContain("(read by hand: this is a "
        + "guide, not a count)");
    });
  it("a failed or untested tool gives no split and is not asked",
    async () => {
      expect(SENT(WORST).verdict).toBe("fail");
      for (const sentiment of [SENT(WORST), null]) {
        const r = await seeded({ sentiment });
        await r.jobs(MON1);
        expect((await r.digest()).en).toContain("no sentiment split");
        expect((await r.digest()).en).not.toMatch(/positive/);
        expect(r.st.labelled).toBe(0);
      }
    });
});

describe("share of voice is refused where it would mislead", () => {
  it("a rival whose search was not tested gives no share", async () => {
    const r = await seeded({ searches: [search(OWN, true),
      search(A, false, false), search(B, false)] });
    await r.jobs(MON1);
    const m = await r.digest();
    expect(m.en).toContain("a rival's search is not tested yet");
    expect(m.en).not.toContain("Share of voice over");
    expect(m.en).toContain("We found 10 public mentions");
  });
  it("with no rival named there is no share, and it asks for one",
    async () => {
      const r = await seeded({ searches: [search(OWN, true)] });
      await r.jobs(MON1);
      expect((await r.digest()).en).toContain("name at least one rival");
    });
  it("a setup without Arabic words, or without an own brand, is held",
    async () => {
      const noAr: BrandSearch = { ...search(A, false),
        terms: { en: [A], ar: [" "] } };
      const r = await seeded({ searches: [search(OWN, true), noAr] });
      expect(setupProblems(r.setup)).toEqual([`${A} has no Arabic words`]);
      expect(await r.jobs(MON1)).toEqual([{ job: `ads-listen:${ORDER}`,
        slot: "2026-12-07", state: "held" }]);
      expect(r.st.reads).toEqual([]);
      expect(setupProblems({ ...r.setup, searches: [search(A, false)] }))
        .toEqual(["exactly one search is the client's own"]);
    });
});

describe("week against week", () => {
  const MON2 = "2026-12-21T06:00:00.000Z";
  const week2 = (own: number, a: number, b: number): Mention[] => [
    ...Array.from({ length: own }, (_, i) => M(`p${i}`, OWN, "2026-12-15",
      "en", "ok")),
    ...Array.from({ length: a }, (_, i) => M(`q${i}`, A, "2026-12-16",
      "ar", "ok")),
    ...Array.from({ length: b }, (_, i) => M(`s${i}`, B, "2026-12-17",
      "en", "ok")),
  ];
  it("names a move of more than three points", async () => {
    const r = await seeded();
    await r.jobs(MON1);
    r.st.items = week2(3, 4, 3);
    expect((await r.jobs(MON2))[0]!.slot).toBe("2026-12-14");
    expect((await r.rec("2026-12-14"))!.move).toEqual({ points: -30,
      verdict: "moved" });
    expect((await r.msgs()).map((m) => m.en).join(" ")).toContain(
      `Against last week, ${OWN} is down 30 points.`);
  });
  it("calls a small move normal, not news", async () => {
    const r = await seeded();
    await r.jobs(MON1);
    r.st.items = week2(6, 3, 1);
    await r.jobs(MON2);
    expect((await r.rec("2026-12-14"))!.move!.verdict).toBe("noise");
    expect((await r.msgs()).map((m) => m.en).join(" ")).toContain(
      "within normal weekly movement");
  });
  it("compares nothing when the search changed between weeks",
    async () => {
      const r = await seeded();
      await r.jobs(MON1);
      r.setup.searches = r.setup.searches.map((x) => ({ ...x,
        version: "v2" }));
      r.st.items = week2(3, 4, 3);
      await r.jobs(MON2);
      expect((await r.rec("2026-12-14"))!.move).toBeUndefined();
    });
});

describe("the words", () => {
  it("never claim a cause or a result", async () => {
    const r = await seeded();
    await r.jobs(MON1);
    const w = digestWords((await r.rec("2026-12-07"))!);
    expect(w.en).not.toMatch(/because|thanks to|caused|revenue|sales/i);
    expect(w.ar).toMatch(/[\u0600-\u06FF]/);
  });
});
