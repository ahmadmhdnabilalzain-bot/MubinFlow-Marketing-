// One invented client's social order, paid, on a host with a hand
// clock, wired as the runner wires it, with stand-in writer and seats.
// Copied into packages/host-prod/tests of a throwaway tree.
import fs from "node:fs";
import path from "node:path";
import { hostServices, type RunnerWiring } from "../src";
import { pgRecords } from "../src/kv";
import { profileRecords } from "../src/client-profile";
import { serviceJobs } from "../src/service-host";
import { briefOfBook } from "../src/social-ports";
import { CLIENT, freshDb, hand, host } from "./kit";
import { answerLanguage, pay } from "./social-world";
import { loadFixture } from "../../contract/tests/marketing-fixture";

type Host = Awaited<ReturnType<typeof host>>;
export type Silent = (who: string) => boolean;
const WORDS = ["bread", "cake", "coffee", "dates", "honey", "oven"];
export const tool = (name: string) => import(path.resolve(__dirname,
  "..", "..", "..", "tools", "lib", name));

async function account(h: Host) {
  const store = h.ports.store, at = h.time.iso();
  await store.create("operator-own", "client-number",
    { client: "operator-own", n: 12, owner: CLIENT, at });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: at });
  await store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: "o@demo.example",
    mobile: "+971500000000", createdAt: at });
  const { giveRecommendation } = await import("../../signup/tests/kit");
  await giveRecommendation({ host: { ports: { store } } } as never,
    CLIENT);
}

async function brief(h: Host, job: string) {
  const f = loadFixture("client-brief") as any;
  const { release: _r, ...base } = f.envelope;
  const { positioning: _p, ...rest } = f.body;
  await h.ports.store.create(CLIENT, "document", { client: CLIENT,
    jobNumber: job, envelope: { ...base, client: CLIENT, version: 1,
      status: "signed-off" }, body: { ...rest, snapshot: {
      ...rest.snapshot, tradeName: "Demo Bakery",
      serviceLines: ["bakery"] },
    sectorWords: "bakery in Ajman" } } as never);
}

async function order(h: Host) {
  await account(h);
  const s = await hostServices(h).signup();
  const c: any = await s.flow.choose(CLIENT, "standard",
    { start: "2026-12-28", days: 45 }, "organic-social");
  if (!c.ok) throw new Error(c.message);
  await s.book.saveOrder({ ...c.order, package: 1 });
  await brief(h, c.job);
  await answerLanguage(h, c.order.id, "English");
  await pay(h, s, c.order.id);
  return c.order.id as string;
}

async function agents(silent: Silent) {
  const { standIns } = await tool("social-rehearsal-standins.mjs");
  let n = 0;
  const post = (day: string) => {
    const w = WORDS[n++ % WORDS.length];
    return { kind: "post", platform: "instagram", day,
      picture: `A ${w} on a marble counter`,
      caption: { en: `Fresh ${w} this morning.` },
      hashtags: ["#UAE", "#Ajman"] };
  };
  const gone = (who: string) => {
    if (silent(who)) throw new Error(`the ${who} gave no answer`);
  };
  return {
    write: async (_b: unknown, days: string[]) => {
      gone("writer");
      return days.map(post);
    },
    seat: async (...a: unknown[]) => {
      gone("judge");
      return standIns().agents.seat(...a);
    },
    repair: async (_x: unknown, p: unknown) => p,
    revise: async (_x: unknown, p: unknown) => p };
}

async function wiring(h: Host, root: string, silent: Silent) {
  const jobsRoot = path.join(root, "jobs");
  const { socialOrderWiring } = await tool("social-order-wiring.mjs");
  const { ports } = await socialOrderWiring({
    records: pgRecords(h.db, h.time.iso), profile: profileRecords(h),
    model: "stand-in", base: root, jobsRoot, briefOf: briefOfBook(h),
    memory: false, catalogue: "", agents: await agents(silent),
    positioner: async () => ({ buyer: { who: "People in Ajman",
      source: "drafted by us, not yet confirmed by the client",
      drafted: true } }) });
  const w = { social: ports, env: { MF_JOBS_ROOT: jobsRoot },
    jobs: serviceJobs(h, ports) } as unknown as RunnerWiring;
  // two still pictures: no video studio is needed
  const so: any = (w.jobs as any).socialOrders;
  const facts = so.facts;
  so.facts = async (...a: any[]) => ({ ...await facts(...a), count: 2,
    perPeriod: { static: 2, carousel: 0, motion: 0, cinematic: 0 } });
  return w;
}

export async function socialWorld(root: string, silent: Silent) {
  const prices = path.join(root, "prices.json");
  fs.copyFileSync(path.join(__dirname, "..", "..", "signup", "tests",
    "fixtures", "prices.json"), prices);
  process.env.MARKETING_PRICES_FILE = prices;
  const clock = hand(Date.UTC(2026, 11, 27, 8));
  const h = await host(await freshDb(), { now: clock });
  const id = await order(h);
  return { h, clock, id, w: await wiring(h, root, silent) };
}
