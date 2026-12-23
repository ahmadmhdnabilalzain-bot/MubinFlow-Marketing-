// The ads plan page's door for a walk (rival-gap unit ads-walk; LEDGER
// 4un, 4uo, 4kg): the page's own reader and writer code (`viewOver`,
// `actOver`) over this file's records, with the real ads order machine
// ticked after every act and every platform a recorded stand-in (no
// network, no account, no spend). The application loads it only when a
// run folder names it in MARKETING_ADS_FIXTURE, never in production.
// What was kept is in the file MARKETING_ADS_FIXTURE_FILE, for the walk
// to read once the application has stopped.
import fs from "node:fs";
import { adsPreviewOver, standInCreatives }
  from "../../../../packages/worker-service/src";
import { actOver, viewOver }
  from "../../../../packages/host-prod/src/ads-doors";
import { at, own, rig, START }
  from "../../../../packages/worker-service/tests/ads-kit";

type Kept = { rows: Record<string, Record<string, unknown>>;
  log: string[]; hours: number };
const FILE = process.env["MARKETING_ADS_FIXTURE_FILE"] as string;

const world = (async () => {
  const kept: Kept = fs.existsSync(FILE)
    ? JSON.parse(fs.readFileSync(FILE, "utf8"))
    : { rows: {}, log: [], hours: 0 };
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
  r.ports.preview = adsPreviewOver(r.e as never, make, now);
  const save = async () => {
    const rows: Kept["rows"] = {};
    for (const c of ["ads-order-config", "ads-order", "ads-act-row",
      "ads-shown", "ads-pieces", "ads-rounds", "client-message",
      "ads-hold"]) {
      rows[c] = Object.fromEntries((await r.records.list(c)).map((x) =>
        [x.key, x.value as unknown]));
    }
    fs.writeFileSync(FILE, JSON.stringify({ rows, log: r.log,
      hours: kept.hours }));
  };
  if (!fs.existsSync(FILE)) {
    r.st.linked = [own("meta"), own("tiktok")];
    await r.pay(START);
    await r.tick(now());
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
  return { edit: (seat: { client: string; name: string }, order: string,
    creative: string, words: { en: string; ar: string }) => actAds(
    undefined, seat, order, { kind: "edit", creative, ...words }) };
}
