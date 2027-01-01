// One invented client's social order of two posts, paid, on a host with a
// hand clock, wired as the runner wires it. Nothing here is live.
import fs from "node:fs";
import path from "node:path";
import { hostServices, type RunnerWiring } from "../src";
import { pgRecords } from "../src/kv";
import { profileRecords } from "../src/client-profile";
import { serviceJobs } from "../src/service-host";
import { briefOfBook } from "../src/social-ports";
import { carried } from "../src/order-words";
import { CLIENT, freshDb, hand, host } from "./kit";
import { haveLogo } from "./logo-in-hand-kit";
import { answerLanguage, pay, signBrief } from "./social-world";
import { mended, MENDS, talkSeats } from "./social-hard-way-seats";

type Host = Awaited<ReturnType<typeof host>>;
const tool = (name: string) => import(path.resolve(__dirname,
  "..", "..", "..", "tools", "lib", name));

async function order(h: Host) {
  const store = h.ports.store, at = h.time.iso();
  await store.create("operator-own", "client-number",
    { client: "operator-own", n: 12, owner: CLIENT, at });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: at });
  await store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: "o@demo.example",
    mobile: "+971500000000", createdAt: at });
  const s = await hostServices(h).signup();
  await haveLogo(h);
  const c: any = await s.flow.choose(CLIENT,
    { start: "2026-12-28", days: 45 }, "organic-social");
  if (!c.ok) throw new Error(c.message);
  await s.book.saveOrder({ ...c.order, package: 1 });
  await signBrief(h, c.job);
  await answerLanguage(h, c.order.id, "English");
  await clientWords(h);
  await pay(h, s, c.order.id);
  return c.order.id as string;
}

// a real order starts with the client's own words in its chat
async function clientWords(h: Host) {
  const key = `${CLIENT}/organic-social`;
  const had = await h.ports.store.get(CLIENT, "intake-chat", key);
  if (!had.ok) throw new Error(had.message);
  const chat = had.record as any;
  const said = await h.ports.store.replace(CLIENT, "intake-chat", { ...chat,
    turns: [...chat.turns, { from: "client", at: h.time.iso(),
      text: "Two posts about our fresh bread, warm in tone." }] },
    had.version);
  if (!said.ok) throw new Error(said.message);
}

// an idea the post's own checks accept, quoting the filed positioning
const say = (v: any) => ([v].flat()[0]?.say ?? "") as string;
const ideaFor = (p: any) => ({ idea: "Warm bread at the counter",
  buyer: say(p?.buyer), today: say(p?.today),
  difference: say(p?.difference),
  opens: { who: "buyer", at: "workplace" },
  scene: { who: "a neighbour", moment: "morning at the counter",
    trouble: "breakfast without fresh bread" },
  things: [{ thing: "loaf", why: "it is what they sell" }],
  question: "Is it still warm?" });

async function agents() {
  const { standIns } = await tool("social-rehearsal-standins.mjs");
  let n = 0;
  const post = (b: any) => (day: string) => {
    const w = ["bread", "cake"][n++ % 2];
    return { kind: "post", platform: "instagram", day, campaign:
    ideaFor(b?.positioning),
      picture: `A ${w} on a marble counter`,
      caption: { en: `Fresh ${w} this morning.` },
      hashtags: ["#UAE", "#Ajman"] };
  };
  return {
    write: async (b: unknown, days: string[]) => days.map(post(b)),
    seat: async (...a: unknown[]) => standIns().agents.seat(...a),
    repair: async (_b: unknown, p: any) => ({ ...p,
      caption: { ...p.caption, en: `${p.caption.en} Warmer.` } }),
    revise: async (_b: unknown, p: unknown) => p };
}

/** What a buyer reads in a caption: unclear until mended enough. */
const reader = async (q: any) => ({ offered: "fresh bread",
  myBusiness: true, clearInThree: mended(q.w.caption.en) >= MENDS });

async function wiring(h: Host, root: string, bought: Map<string, number>) {
  const jobsRoot = path.join(root, "jobs");
  const { socialOrderWiring } = await tool("social-order-wiring.mjs");
  const seats = await talkSeats(h.time.iso);
  const { standInPng } = await tool("social-pictures.mjs");
  const { ports } = await socialOrderWiring({
    records: pgRecords(h.db, h.time.iso), profile: profileRecords(h),
    talkSeat: seats.talkSeat, model: "stand-in", base: root, jobsRoot,
    briefOf: briefOfBook(h), memory: false, catalogue: "",
    pictures: async (x: any) => {
      const key = JSON.stringify([x?.prompt ?? x, x?.id, x?.frame]);
      bought.set(key, (bought.get(key) ?? 0) + 1);
      return { bytes: standInPng(1080), standIn: false };
    }, agents: await agents(), buyer: reader,
    positioner: async () => ({ buyer: { who: "People in Ajman",
      source: "drafted by us, not yet confirmed by the client",
      drafted: true } }) });
  const held = carried(h as any, ports as any, "organic-social");
  const w = { social: held, env: { MF_JOBS_ROOT: jobsRoot },
    jobs: serviceJobs(h, held) } as unknown as RunnerWiring;
  // two still pictures: no video studio is needed
  const so: any = (w.jobs as any).socialOrders;
  const facts = so.facts;
  so.facts = async (...a: any[]) => ({ ...await facts(...a), count: 2,
    perPeriod: { static: 2, carousel: 0, motion: 0, cinematic: 0 } });
  return { w, calls: seats.calls };
}

export async function hardWorld(root: string) {
  const prices = path.join(root, "prices.json");
  fs.copyFileSync(path.join(__dirname, "..", "..", "signup", "tests",
    "fixtures", "prices.json"), prices);
  process.env["MARKETING_PRICES_FILE"] = prices;
  const clock = hand(Date.UTC(2026, 11, 27, 8));
  const h = await host(await freshDb(), { now: clock });
  const id = await order(h);
  const bought = new Map<string, number>();
  return { h, clock, id, bought, ...await wiring(h, root, bought) };
}
