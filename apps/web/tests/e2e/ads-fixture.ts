// The ads plan page's door for a walk (rival-gap unit ads-walk; LEDGER
// 4un, 4uo, 4kg): the page's own reader and writer code (`viewOver`,
// `actOver`) over this file's records, with the real ads order machine
// ticked after every act and every platform a recorded stand-in (no
// network, no account, no spend). The application loads it only when a
// run folder names it in MARKETING_ADS_FIXTURE, never in production.
// What was kept is in the file MARKETING_ADS_FIXTURE_FILE, for the walk
// to read once the application has stopped.
import fs from "node:fs";
import { adsCrisisJobs, adsPreviewOver, standInCreatives }
  from "../../../../packages/worker-service/src";
import { actOver, viewOver }
  from "../../../../packages/host-prod/src/ads-doors";
import { causeViewOver, fileCauseOver }
  from "../../../../packages/host-prod/src/ads-cause";
import { at, own, rig, START }
  from "../../../../packages/worker-service/tests/ads-kit";
import { signShown, signingMaker }
  from "../../../../packages/worker-service/tests/ads-sign-kit";

type Kept = { rows: Record<string, Record<string, unknown>>;
  log: string[]; hours: number; sent: Record<string, string[]> };
const FILE = process.env["MARKETING_ADS_FIXTURE_FILE"] as string;

const world = (async () => {
  const kept: Kept = fs.existsSync(FILE)
    ? JSON.parse(fs.readFileSync(FILE, "utf8"))
    : { rows: {}, log: [], hours: 0, sent: {} };
  const r = rig();
  for (const [c, rows] of Object.entries(kept.rows)) {
    for (const [k, v] of Object.entries(rows)) await r.records.put(c, k, v);
  }
  const now = () => at(kept.hours);
  // a walk of the search words asks for an ad that carries them
  const make = process.env["MARKETING_ADS_FIXTURE_SEARCH"]
    ? async (...a: Parameters<typeof standInCreatives>) =>
      (await standInCreatives(...a)).map((c) => ({ ...c, search: {
        keywords: ["fresh bread dubai"], headlines: ["Fresh bread",
          "Baked at dawn", "Demo Bakery"], descriptions: [
          "Bread baked daily.", "Come and see us."] } }))
    : standInCreatives;
  // the creative director's stand-in: no ad is approved unsigned
  r.ports.preview = adsPreviewOver(r.e as never,
    signingMaker(r.records, make), now);
  // the words each campaign is built with: what a platform is sent
  for (const w of Object.values(r.ports.writers)) {
    const build = w.build;
    w.build = async (c, o, p, ads) => {
      kept.sent[p.platform] = ads.map((a) => a.text.en);
      return build(c, o, p, ads);
    };
  }
  const save = async () => {
    const rows: Kept["rows"] = {};
    for (const c of ["ads-order-config", "ads-order", "ads-act-row",
      "ads-shown", "ads-pieces", "ads-rounds", "client-message",
      "ads-hold", "ads-cause", "ads-crisis", "ads-lift", "ads-signed"]) {
      rows[c] = Object.fromEntries((await r.records.list(c)).map((x) =>
        [x.key, x.value as unknown]));
    }
    fs.writeFileSync(FILE, JSON.stringify({ rows, log: r.log,
      hours: kept.hours, sent: kept.sent }));
  };
  if (!fs.existsSync(FILE)) {
    r.st.linked = [own("meta"), own("tiktok")];
    await r.pay(START);
    await r.tick(now());
    // a walk of the lift starts with an open comment alarm
    if (process.env["MARKETING_ADS_FIXTURE_ALARM"]) {
      await r.records.put("ads-crisis", `demo-bakery/o1`, { alarms: [{
        key: "comment-spike/meta", subject: "meta", level: 1,
        raisedAt: now(), answerBy: now(), figures: "",
        routeToAccountManager: false }], paused: { meta: { at: now(),
        alarm: "comment-spike/meta" } }, pending: [], lifted: {},
      seenLifts: [], log: [], held: [] });
    }
    await save();
  }
  return { r, kept, now, save };
})();

/** The page's reader: the production door's view, over these records. */
export async function adsViewOf(_h: unknown, client: string, order: string,
  plan: string) {
  return viewOver((await world).r.records as never, client, order, plan);
}

/** The signed-in act, then the order machine at the next hour. */
export async function actAds(_h: unknown, seat: { client: string;
  name: string }, order: string, a: Parameters<typeof actOver>[4]) {
  const w = await world;
  w.kept.hours += 1;
  const done = await actOver(w.r.records as never, w.now(), seat, order, a);
  await w.r.tick(w.now());
  await w.save();
  return done;
}

/** The client's own words, taken as the production door takes them. */
export async function adsDoorsOf() {
  return { edit: async (seat: { client: string; name: string },
    order: string, creative: string,
    words: { en: string; ar: string }) => {
    // as production does: their words are signed before they are kept
    const w = await world;
    const state = await w.r.records.get("ads-order",
      `${seat.client}/${order}`) as { creatives: Record<string,
      { creative: Parameters<typeof signShown>[3] }> };
    await signShown(w.r.records, seat.client, order,
      { ...state.creatives[creative]!.creative, text: words });
    return actAds(undefined, seat, order,
      { kind: "edit", creative, ...words });
  } };
}

/** The cause form's doors, over the same records. */
export async function adsCauseView(_h: unknown, client: string,
  order: string) {
  const w = await world;
  return causeViewOver(w.r.records as never, w.now(), client, order);
}
export async function fileAdsCause(_h: unknown, seat: { client: string;
  name: string }, order: string, a: { about: string; words: string }) {
  const w = await world;
  const done = await fileCauseOver(w.r.records as never, w.now(), seat,
    order, a);
  await w.save();
  return done;
}

/** The lift: the owner's act, then the comment watch's next pass. */
export async function liftAds(_h: unknown, seat: { client: string;
  name: string }, order: string, alarm: string) {
  const w = await world;
  w.kept.hours += 1;
  const at = w.now(), key = `${seat.client}/${order}`;
  await w.r.records.put("ads-lift", `${key}/1`, { id: "l1", at, alarm,
    by: seat.name, signedInAs: seat.client });
  const lifts = (await w.r.records.list("ads-lift")).map((x) =>
    x.value as never);
  await adsCrisisJobs(w.r.e, w.r.ports, { baseline: async () => undefined,
    lifts: async () => lifts }, seat.client, at);
  await w.save();
  return { ok: true as const };
}
