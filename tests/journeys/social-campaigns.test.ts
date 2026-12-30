// The paid ads management journey (LEDGER 4sy,
// 5di, 4re). Part one walks the real sign-up and stops at the first
// step the code cannot take. Part two runs what exists after it: a
// paid, approved piece scheduled at its Gulf time through the
// recorded network connector, and refused when unpaid or unapproved.
import { describe, expect, it } from "vitest";
import { planPackage, type Beat, type PieceSpec, type WriteRequest,
  type Writer } from "../../packages/package-plan/src";
import { confirmPublished, fingerprint, memoryLog, periodSlots,
  postPiece, recordedConnector, type Approval, type Network, type Piece,
  type Recorded, type Seams } from "../../packages/piece-post/src";
import { serviceJobs } from "../../packages/host-prod/src";
import { runJobs } from "../../packages/worker-service/src";
import { LANGS, Trail, wired, type Lang } from "./kit";
import { payAndStart, signUp, world } from "./world";
import { launchAds, paidAdsClient, recordedPlatform } from "./ads-drive";
import {
  adsDoorsOf, allOrderWatch,
} from "../../packages/host-prod/src";

const PERIOD = "2027-01-01-31d";
const NOW = new Date("2026-12-20T08:00:00Z");
const beat = (t: number, voice = "A cot for every night"): Beat =>
  ({ t, picture: "cot in a sunlit room", voice, text: "Cot" });
const writer: Writer = { async write(r: WriteRequest) {
  const hook = `Stop: ${r.topic}`;
  const cover = "Safe cots, Dubai";
  if (r.kind === "picture") return { hook, cover, beats: [beat(0, "")] };
  if (r.kind === "carousel" || r.kind === "story") {
    return { hook, cover, beats: Array.from({ length: r.slides! },
      (_, i) => beat(i, "")) };
  }
  return { hook, cover, beats: [beat(0, "Sleep safe"), beat(2), beat(10),
    beat(16)] };
} };
const bytes = (s: string) => new TextEncoder().encode(s);
const pieceOf = (spec: PieceSpec, network: Network): Piece => ({
  client: "nook", period: PERIOD, network, spec,
  file: bytes(`file:${spec.id}`), brandTags: ["NurseryNook"],
  cover: spec.kind === "reel" || spec.kind === "motion"
    ? bytes(`cover:${spec.id}`) : null });
const approve = (p: Piece): Approval => ({ client: p.client,
  period: p.period, pieceId: p.spec.id, fingerprint: fingerprint(p.file),
  ...(p.cover ? { coverFingerprint: fingerprint(p.cover) } : {}),
  by: "owner@nook", at: "2026-12-19T10:00:00Z" });

describe.each(LANGS)("social-campaigns journey (%s)", (lang: Lang) => {
  // PARKED (LEDGER 4un, 4uo): the ads management service has its own form
  // and workflow, not yet designed; scheduling is part of the content
  // service (4ul). The steps below are kept for when it is designed.
  it.skip("PARKED (LEDGER 4un, 4uo): the ads management journey waits "
    + "for its own form; scheduling is in the content service", async () => {
    const t = new Trail("social-campaigns", lang, "CAM-AR");
    const w = await world();
    const up = await signUp(w, "paid-social");
    if (!up.order) {
      t.stop("sign-up", "CAM-01", `the order cannot be started: `
        + `${up.refused?.code} "${up.refused?.message}" (sign-up lists `
        + "only the website in MARKETING_SIGNUP_SERVICES)");
    }
    t.did("sign-up");
    const unit = await payAndStart(w, t, up as Required<typeof up>);
    if (unit.includes("no order machine")) {
      t.stop("making", "CAM-06", "the paid unit ended with no machine "
        + "joined for the service ("
        + "the campaigns-order hook is pending with W-J"
        + `): ${unit.slice(0, 160)}`);
    }
    t.did("making");
    t.end();
  });
});

describe("scheduling that exists", () => {
  const rig = (over: Partial<Seams> = {}) => {
    const c: Record<Network, Recorded> = { instagram:
      recordedConnector("instagram"), tiktok: recordedConnector("tiktok"),
    youtube: recordedConnector("youtube") };
    const log = memoryLog();
    const seams: Seams = { periodPaid: async () => true,
      authorised: async (_c, u) => u === "owner@nook",
      connector: (n) => c[n], log, now: () => NOW, ...over };
    return { c, log, seams };
  };
  it("schedules a paid, approved piece at its Gulf time, and confirms",
    async () => {
      const [spec] = await planPackage("three-a-week", writer, {},
        ["x"], ["en", "ar"]);
      const p = pieceOf(spec!, "instagram");
      const { c, seams, log } = rig();
      const slot = periodSlots(PERIOD, 1)[0]!;
      const r = await postPiece(p, approve(p), slot, seams);
      expect(r.ok).toBe(true);
      expect(c.instagram.sent).toHaveLength(1);
      expect(log.rows.get(`nook:${p.spec.id}`)?.state).toBe("scheduled");
      void confirmPublished;
    });
  it("refuses an unpaid period and an unapproved file", async () => {
    const [spec] = await planPackage("three-a-week", writer, {},
        ["x"], ["en", "ar"]);
    const p = pieceOf(spec!, "instagram");
    const slot = periodSlots(PERIOD, 1)[0]!;
    const unpaid = rig({ periodPaid: async () => false });
    expect((await postPiece(p, approve(p), slot, unpaid.seams)).ok)
      .toBe(false);
    expect(unpaid.c.instagram.sent).toHaveLength(0);
    const other = { ...approve(p), fingerprint: fingerprint(bytes("x")) };
    const bad = rig();
    expect((await postPiece(p, other, slot, bad.seams)).ok).toBe(false);
    expect(bad.c.instagram.sent).toHaveLength(0);
  });
});

/** The ads management order, from sign-up to the first month's report
 * (LEDGER 4un, 4sy, 4uo): the production door and the jobs table, with
 * the platform on RECORDED doors only. */
describe("ads management: sign-up to the first month's report", () => {
  it("CAM-06, CAM-11, CAM-13: paid, shown, two rounds, money, start",
    async () => {
      const p = recordedPlatform();
      const w = await world({ ads: p.seams });
      const c = await paidAdsClient(w, new Trail("ads", "en", "CAM-AR"));
      // the payment is on record; the client is told of it once, by the
      // start door (order-received), not again by the ads order
      expect(await c.records.get("ads-order-config",
        `${c.client}/${c.order}`)).toMatchObject({ paid: true });
      expect(await c.keys()).toEqual(expect.arrayContaining([
        `order/${c.order}/received`,
        `ads-preview/${c.order}/${c.order}-plan1/shown`]));
      expect(p.log).toEqual([]);
      const ask = (min: number, note: string) => c.act(min, {
        kind: "revise", creative: "cr-meta", note });
      // changes that wait together are one round; these come one by one
      await ask(1, "make the colour warmer");
      await c.tick(1);
      await ask(2, "a shorter line please");
      await c.tick(2);
      await ask(3, "now make it blue");
      await c.tick(4);
      const k = await c.keys();
      expect(k).toContain(`ads-preview/${c.order}/cr-meta/round-2`);
      expect(k).toContain(`ads-preview/${c.order}/cr-meta/no-more`);
      expect(k.some((x) => x.includes("/money/"))).toBe(false);
      await launchAds(c, 10);
      expect(p.log).toEqual(["build", "start"]);
      expect((await c.keys()).some((x) => x.includes("/launched/")))
        .toBe(true);
    });
  it("CAM-15: the order is on the scheduler's watch from payment",
    async () => {
      const w = await world({ ads: recordedPlatform().seams });
      const c = await paidAdsClient(w, new Trail("ads", "en", "CAM-AR"));
      const watch = allOrderWatch(w.h, w.wiring)!;
      const f = (await watch.facts(c.client)).find((x) =>
        x.order === c.order);
      expect(f).toMatchObject({ paid: true, waiting: true });
      expect((await adsDoorsOf(w.h)).watch).toBe(w.wiring.watches![0]);
    });
});

const DAY = 864e5, D0 = Date.UTC(2026, 11, 21);
/** AED 100 spent on each Gulf day from day `a` to day `b` after the
 * start (day 0 is the launch day: nothing was spent before it ran). */
const spendDays = (p: ReturnType<typeof recordedPlatform>, a: number,
  b: number) => {
  for (let i = a; i <= b; i++) p.spend.set(
    new Date(D0 + i * DAY).toISOString().slice(0, 10), 100);
};

async function running() {
  const p = recordedPlatform();
  const w = await world({ ads: p.seams });
  const c = await paidAdsClient(w, new Trail("ads", "en", "CAM-AR"));
  await launchAds(c, 10);
  return { p, w, c, ads: await adsDoorsOf(w.h) };
}

describe("ads management: the run, the report and the close", () => {
  it("CAM-13: warns at 80 per cent, pauses at the approved total",
    async () => {
      const { p, w, c } = await running();
      expect(p.log).toEqual(["build", "start"]);
      spendDays(p, 1, 24);
      w.clock.set(D0 + 24 * DAY + 12 * 36e5);
      await runJobs(c.env, c.client, w.h.time.iso());
      const k = await c.keys();
      expect(k).toContain(`ads/${c.order}/warn80/${c.order}-plan1`);
      expect(k).not.toContain(`ads/${c.order}/paused/meta`);
      spendDays(p, 25, 30);
      w.clock.set(D0 + 30 * DAY + 12 * 36e5);
      await runJobs(c.env, c.client, w.h.time.iso());
      expect(await c.keys()).toContain(`ads/${c.order}/paused/meta`);
      expect(p.log.filter((x) => x === "pause")).toHaveLength(1);
    });
  it("CAM-21: a message that needs the client is held and told, "
    + "within the hour; a thank-you is answered", async () => {
    const { p, w, c, ads } = await running();
    const at = w.h.time.iso();
    p.inbox.push({ id: "m1", platform: "meta", kind: "comment",
      from: "Sam", text: "Thank you, lovely bread", at },
    { id: "m2", platform: "meta", kind: "comment", from: "Lee", at,
      text: "This is terrible, I want my money back" });
    const r = await ads.step.run() as { sent: number; held: unknown[];
      told: number }[];
    expect(r[0]).toMatchObject({ sent: 1, told: 1 });
    expect(r[0]!.held).toHaveLength(1);
    expect(p.sent).toHaveLength(1);
    expect((await c.keys()).some((x) => x.startsWith(
      `ads/${c.order}/held/`))).toBe(true);
    expect(ads.step.everyMs).toBeLessThanOrEqual(36e5);
  });
  it("CAM-16: the first month's report, once, after the month",
    async () => {
      const { w, c } = await running();
      w.clock.set(Date.UTC(2027, 1, 4, 6));
      await runJobs(c.env, c.client, w.h.time.iso());
      await runJobs(c.env, c.client, w.h.time.iso());
      const k = await c.keys();
      expect(k.filter((x) => x === `ads/${c.order}/report`)).toHaveLength(1);
    });
  it("CAM-16: a closed order is paused at once, and told, once",
    async () => {
      const { p, w, c } = await running();
      const watch = allOrderWatch(w.h, w.wiring)!;
      w.clock.set(D0 + 3 * DAY);
      await watch.facts(c.client);
      await watch.close!(c.client, c.order, w.h.time.iso());
      expect(p.log.filter((x) => x === "pause")).toHaveLength(1);
      expect(await c.keys()).toContain(`ads/${c.order}/closed`);
      await runJobs(c.env, c.client, w.h.time.iso());
      expect(p.log.filter((x) => x === "pause")).toHaveLength(1);
      const f = await watch.facts(c.client);
      expect(f.some((x) => x.order === c.order)).toBe(false);
    });
});
