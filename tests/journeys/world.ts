// The real production wiring the journeys sign up on (LEDGER 4sy): the
// host over an in-process database, its sign-up world, the queue, and
// Stripe as the host chooses it (its HTTP is the one stand-in).
import { standInArabic } from "../../tools/lib/social-arabic.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { workRound } from "../../packages/queue/src";
import {
  adsDoorsOf, hostServices, machinesOf, orderStarter, scheduleWiringOf,
  wiringOf, type AdsSeams, type WiringSeams,
} from "../../packages/host-prod/src";
import { briefOfBook } from "../../packages/host-prod/src/social-ports";
import { profileRecords }
  from "../../packages/host-prod/src/client-profile";
import { socialFiles } from "../../packages/host-prod/src/schedule-doors";
import type { Http } from "../../packages/connect-zernio/src";
import {
  ENV, FULL, freshDb, hand, host,
} from "../../packages/host-prod/tests/kit";
import { giveRecommendation } from "../../packages/signup/tests/kit";
<<<<<<< HEAD
import { completeList } from "../../packages/signup/tests/list-kit";
import { marketingChatKey } from "../../packages/contract/src";
import { loadFixture } from "../../packages/contract/tests/marketing-fixture";
||||||| merged common ancestors
import { loadFixture } from "../../packages/contract/tests/marketing-fixture";
=======
>>>>>>> origin/claude/w-fourth-join
import { marketingFixture } from "../../packages/marketing/src/marketing";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { writeSearchForm } from "../../packages/host-prod/src/search-form";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { keepZip } from "../../packages/worker-service/src/zip-store";
import { logoAct, logoEvents, runJobs, standInMakers, type JobEnv }
  from "../../packages/worker-service/src";
import { asMade } from "./made-logos";
import { noPicture } from "./no-picture";
import { socialStandIns } from "./social-writer";
import { signedPaid } from "./kit";
import { saidYes } from "./signed-intake";
import { signingMaker }
  from "../../packages/worker-service/tests/ads-sign-kit";
import { uaeDay } from "../../packages/signup/src";

export const SECRET = "whsec_0001";
const PRICES = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "wj-")),
  "prices.json");
// frozen test prices: the real table holds none (LEDGER 5ca)
const OWN = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..",
  "packages", "signup", "tests", "fixtures", "prices.json"), "utf8"));
fs.writeFileSync(PRICES, JSON.stringify({ ...OWN, website: "2500.00",
  "logo-identity": "1500.00", "search-optimisation": "1200.00",
  "paid-social": "1100.00" }));

/** Stripe's session answer, the only outside call the journeys make. */
const stripeHttp = (fresh = false) => {
  let n = 0;
  return async (r: { method: string; url: string }) => {
    if (r.method === "POST" && r.url.endsWith("/v1/checkout/sessions")) {
      const id = fresh ? `cs_test_${++n}` : "cs_test_1";
      return { status: 200, body: JSON.stringify({ id,
        url: `https://checkout.stripe.test/${id}` }) };
    }
    return { status: 404, body: "{}" };
  };
};

/** `social`: the production social machine joined, its seats scripted
 * at the seat boundary (no model call, no picture). */
export async function world(o: { social?: boolean; ads?: AdsSeams;
  /** The scheduling door on, its network edge this stand-in. */
  zernio?: Http;
  /** A new Stripe session id for each checkout (a second order). */
  freshSessions?: boolean;
  /** The website makers' model and picture seams, and the bar's ports:
   * the edges the website journey records (4sm). */
  website?: object; bar?: WiringSeams["bar"];
  /** The concept path: the older council one unless a walk names the
   * cards, which every order the app opens takes. */
  conceptPath?: "cards" | "council";
  /** Logo work the client is told of (see made-logos.ts). */
  madeLogos?: boolean } = {}) {
  process.env["MARKETING_PRICES_FILE"] = PRICES;
  process.env["MARKETING_PAYMENTS"] = "1";
  const db = await freshDb();
  const clock = hand();
  const z = o.zernio;
  const stripe = stripeHttp(o.freshSessions);
  const h = await host(db, { http: { stripe }, now: clock,
    env: { ...ENV, ZERNIO_KEY: "zk_test_0001" } }, {
    secrets: { ...FULL.secrets, "stripe-hook": "HOOK",
      ...(z ? { "zernio-key": "ZERNIO_KEY" } : {}) },
    // a delivered site's forms post back to the app's public address
    ...(z || o.website ? { app: { origin:
      "https://app.example.test" } } : {}),
    vendors: { stripe: { on: true, keySecret: "stripe-key",
      webhookSecret: "stripe-hook" },
    ...(z ? { zernio: { on: true, keySecret: "zernio-key", live: true,
      agencyAccountIds: ["ours1"] } } : {}) } });
  const s = await hostServices(h).signup();
  // the ads order's doors are made once for the host: the recorded
  // platform doors of a journey are joined here, before the wiring
  // the stand-in director signs what the stand-in maker makes: an
  // unsigned ad cannot be approved by anyone
  if (o.ads) {
    await adsDoorsOf(h, { ...o.ads, creatives: signingMaker(
      pgRecords(h.db, h.time.iso), o.ads.creatives!) });
  }
  // the production door of a verified payment (the cli's own wiring)
  const ordersDir = fs.mkdtempSync(path.join(os.tmpdir(), "wo-"));
  const jobsRoot = fs.mkdtempSync(path.join(os.tmpdir(), "wj-jobs-"));
  // the flow's tools read the jobs root from the worker's environment
  if (o.website) process.env["MF_JOBS_ROOT"] = jobsRoot;
  const records = pgRecords(h.db, h.time.iso);
  const standIns = standInMakers(records, logoEvents(records).list,
    keepZip);
  const wiring = await wiringOf(h, { MARKETING_ORDERS_DIR: ordersDir,
    ...(o.website ? { MF_JOBS_ROOT: jobsRoot, MARKETING_BUILDS_DIR:
      fs.mkdtempSync(path.join(os.tmpdir(), "wl-builds-")) } : {}) },
  // most walks drive the older council path, which orders opened
  // before the card path still take
  { conceptPath: o.conceptPath ?? "council",
    // while judging is held (4ts) a real logo order only waits, so the
    // walks give the stand-ins the host itself never imports
    logoMakers: o.madeLogos ? asMade(records, standIns) : standIns,
    ...(o.website ? { website: o.website } : {}),
    ...(o.bar ? { bar: o.bar } : {}) });
  const social = o.social ? await socialWiring(h, ordersDir) : undefined;
  if (social) wiring.social = social;
  if (z) {
    // the host's own scheduling door; only its network edge is scripted
    const sw = await scheduleWiringOf(h, { http: z,
      files: socialFiles(path.join(ordersDir, "social")) });
    if ("off" in sw) throw new Error(sw.off);
    h.queue.handlers["social-post"] = sw.handler;
    wiring.schedule = sw.ports;
  }
  h.useStartOrder(orderStarter(h, await machinesOf(h, wiring, "journey")));
  const round = () => workRound({ db, now: h.time.ms,
    handlers: h.queue.handlers, id: "w", slots: 1,
    settings: h.queue.settings });
  return { db, h, s, round, ordersDir, jobsRoot, wiring, clock };
}
export type World = Awaited<ReturnType<typeof world>>;

/** A client signs up (e-mail proof, mobile, terms) and picks `service`.
 * Returns the refusal as `refused` when the service cannot be picked. */
export async function signUp(w: World, service = "website") {
  const started = await w.s.flow.start("noor@demo-bakery.example");
  if (!started.ok) throw new Error(started.message);
  const code = w.s.proof.sent.at(-1)!.code;
  const ok = await w.s.flow.confirm(started.proof, code);
  if (!ok.ok) throw new Error(ok.message);
  const c = await w.s.flow.complete({ mobile: "0500000001",
    email: "noor@demo-bakery.example", proof: started.proof,
    business: "Demo Bakery", terms: w.s.texts.terms.version,
    privacy: w.s.texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  const rig = { host: { ports: { store: w.h.ports.store } } };
  await giveRecommendation(rig as never, c.client);
  // never a day already past: a walk may run on the machine's own day
  const today = uaeDay(new Date(w.h.time.ms()));
  const start = today > "2026-12-20" ? today : "2026-12-20";
  const o = await w.s.flow.choose(c.client, "standard",
    { start, days: 45 }, service);
  if (!o.ok) return { client: c.client, refused: { code: o.code,
    message: o.message } };
  // the form's package names a content order's price (4vf): package 1
  if (service === "organic-social") {
    await w.s.book.saveOrder({ ...o.order, package: 1 });
  }
  return { client: c.client, order: o.order, job: o.job };
}

/** The app opens a signed-up client for the work (its switch) once the
 * business profile is saved, by the owner who accepted the terms. */
export async function openAsApp(w: World, client: string) {
  const profile = await w.h.ports.store.create(client, "profile",
    { ...marketingFixture("client-profile"), client } as never);
  if (!profile.ok && profile.code !== "exists") {
    throw new Error(profile.message);
  }
  const terms = await w.h.ports.store.list(client, "terms");
  if (!terms.ok) throw new Error("no terms");
  const open = await w.h.openClient(client, {
    ...terms.records[0]!.record.by, role: "client-owner" });
  if (!open.ok) throw new Error(open.message);
}

<<<<<<< HEAD
/** The client's confirmation of the read-back brief. */
export async function confirmBrief(w: World, client: string, job: string) {
  const f = loadFixture("client-brief");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  await w.h.ports.store.create(client, "document", { client,
    jobNumber: job, envelope: { ...base, client, version: 1,
      status: "signed-off", signOff: { by: "account-manager",
        date: "2026-12-20" }, clientApproval: { name: "Noor",
        role: "client-owner", date: "2026-12-20", proof: "chat" } },
    body: f["body"] } as never);
}

/** The search client's own form: the till asks for it (5dp). It takes a
 * public address only; the walk's audit reads the chat's local one. */
export async function fillSearchForm(w: World, client: string,
  order: string) {
  const site = "https://demo-bakery.example/";
  const r = await writeSearchForm(pgRecords(w.db, w.h.time.iso), client,
    order, { site, sector: "food", areas: ["dubai"], goals: ["calls"],
      languages: ["en", "ar"] });
  if (!r.ok) throw new Error(`search form refused: ${JSON.stringify(r)}`);
}

/** Whether the order's chat has had the client's yes. */
async function listInHand(w: World, client: string, id: string) {
  const o = (await w.s.book.order(client, id))!;
  const got = await w.h.ports.store.get(client, "intake-chat",
    marketingChatKey(client, o.service as "website"));
  return got.ok && got.record.order === id && !!got.record.confirmedAt;
}

/** The stand-in client's answers to every line its order asks for, where
 * the journey's chat has not had the client's yes (LEDGER 5dp). What the
 * chat already holds for this order stays as it was said. */
export async function answerList(w: World, client: string, id: string) {
  const o = (await w.s.book.order(client, id))!;
  for (const s of o.service ? [o.service] : o.orderedServices ?? []) {
    await completeList(w.h.ports.store, client, id, s);
  }
}

||||||| merged common ancestors
/** The client's confirmation of the read-back brief. */
export async function confirmBrief(w: World, client: string, job: string) {
  const f = loadFixture("client-brief");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  await w.h.ports.store.create(client, "document", { client,
    jobNumber: job, envelope: { ...base, client, version: 1,
      status: "signed-off", signOff: { by: "account-manager",
        date: "2026-12-20" }, clientApproval: { name: "Noor",
        role: "client-owner", date: "2026-12-20", proof: "chat" } },
    body: f["body"] } as never);
}

=======
>>>>>>> origin/claude/w-fourth-join
/** The walk every service shares after sign-up: the brief read back and
 * confirmed, payment only by a SIGNED event (a forged one is refused),
 * the unit the verified event puts, and what the production door did
 * with it. Returns the unit's answer, for the journey to read. */
export async function payAndStart(w: World, t: {
  did(step: string): void }, up: { client: string; order: { id: string };
  job: string; atTill?: () => Promise<void> }, secret = SECRET) {
<<<<<<< HEAD
  const { client, order, job } = up;
  // while the service's list is not all in hand, no payment is taken
  // (5dp); a journey that has held its chat has nothing left to refuse
  if (!await listInHand(w, client, order.id)) {
    const early = await w.s.flow.pay(client, order.id,
      { success: "/ok", cancel: "/no" });
    if (early.ok) throw new Error("payment was asked before the list");
  }
  await confirmBrief(w, client, job);
||||||| merged common ancestors
  const { client, order, job } = up;
  const early = await w.s.flow.pay(client, order.id,
    { success: "/ok", cancel: "/no" });
  if (early.ok) throw new Error("payment was asked before the brief");
  await confirmBrief(w, client, job);
=======
  const { client, order } = up;
  // with no yes on the order yet, the door must be shut
  if (!(await w.s.book.order(client, order.id))?.briefYes) {
    const early = await w.s.flow.pay(client, order.id,
      { success: "/ok", cancel: "/no" });
    if (early.ok) throw new Error("payment was asked before the yes");
  }
  await saidYes(w, client, order);
>>>>>>> origin/claude/w-fourth-join
  t.did("readback-confirm");
  await up.atTill?.();
  await answerList(w, client, order.id);
  const asked = await w.s.flow.pay(client, order.id,
    { success: "/ok", cancel: "/no" });
  if (!asked.ok) throw new Error(asked.message);
  const kept = (await w.s.book.order(client, order.id))!;
  const ev = signedPaid({ session: kept.session!, client, order: kept.id,
    amount: kept.grossFils, secret,
    nowMs: w.h.time.ms(), id: `j-${order.id}` });
  if ((await w.s.callback(ev.body, "t=1,v1=00")).ok) {
    throw new Error("a forged event was accepted");
  }
  if (!(await w.s.callback(ev.body, ev.header)).ok) {
    throw new Error("the signed event was refused");
  }
  if ((await w.s.book.order(client, order.id))?.state !== "paid") {
    throw new Error("the verified event did not pay the order");
  }
  t.did("payment-verified-event");
  await w.round();
  const u = await w.db.query("select state, result from queue_units "
    + "where kind = $1 and payload->>$2 = $3", ["website-order-start", "order",
    order.id]);
  return JSON.stringify(u.rows.at(-1) ?? null);
}

/** The production seams, records and matrix over the host's database;
 * only the writer, the seats and the makers are scripted. */
async function socialWiring(h: Awaited<ReturnType<typeof host>>,
  dir: string) {
  const { socialOrderWiring } = await import(
    "../../tools/lib/social-order-wiring.mjs") as { socialOrderWiring:
    (o: object) => Promise<{ ports: NonNullable<
      Awaited<ReturnType<typeof wiringOf>>["social"]> }> };
  // no picture or film model in a journey: stand-ins are files (4sm)
  return (await socialOrderWiring({ arabicGate: standInArabic,
  standIns: true, pictures: noPicture, records: pgRecords(h.db, h.time.iso),
    briefOf: briefOfBook(h), profile: profileRecords(h),
    model: "claude-sonnet-5-6", base: path.join(dir, "social"),
    jobsRoot: path.join(dir, "jobs"), ...await socialStandIns() })).ports;
}
