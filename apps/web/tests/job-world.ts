// A local world for the delivery end of a website job: a run folder
// with one client, its owner, a member, the operator, a job that names
// its sign-up order, and the signed-off documents the build needs.
import { createCited, dropOtherStandIns } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { uaeDayAt } from "../src/lib/uae-day";
import {
  mkdirSync, mkdtempSync, readFileSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  marketingPeriodFrom, marketingPeriodOrderId, type MarketingSigner,
} from "@payroll/contract";
import { giveList } from "../../../packages/signup/tests/list-kit";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { sayYes } from
  "../../../packages/marketing/tests/marketing/services/yes-kit";
import { kit as hostKit } from "../src/server/host";
import { world } from "../src/server/signup-world";
import type { HostKit } from "../src/server/kit";
import type { Seat } from "../src/server/seat";

export const CLIENT = "kestrel-bakery";
const OPERATOR = "operator-own";
const NEEDS = ["client-brief", "website-copy", "website-visuals",
  "website-design",
  "measurement-plan", "website-brief", "website-motion-choice",
  "website-motion"];
const ASKED = ["client-brief", "website-brief", "website-motion-choice"];
const SIGNER: Record<string, string> = { "client-brief": "account-manager",
  "website-copy": "creative-director",
  "website-visuals": "creative-director",
  "website-design": "creative-director",
  "measurement-plan": "account-manager",
  "website-motion": "creative-director" };

const person = (id: string, name: string, role: string) =>
  ({ userId: id, name, role }) as MarketingSigner;

async function seatOf(kit: HostKit, key: string): Promise<Seat> {
  const p = kit.people().find((x) => x.key === key);
  if (!p) throw new Error(`no person ${key}`);
  const s = kit.signIn(p);
  if (!s.ok) throw new Error(s.message);
  const r = await kit.ports.identity.current(s.session);
  if (!r.ok) throw new Error(r.message);
  return { session: s.session, signer: r.signer, client: r.client,
    reader: r.signer.role === "operator" ? "operator" : "client" };
}

async function seedOne(kit: HostKit, job: string, a: string, i: number) {
  const f = loadFixture(a);
  // the brief can exist before payment, so it is dated today; the
  // work documents keep the dates their fixtures were reviewed on
  const early = a === "client-brief";
  const day = early ? uaeDayAt() : "2027-07-01";
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const envelope = { ...base, client: CLIENT, version: 20 + i,
    ...(early ? { date: day } : {}),
    status: "signed-off", signOff: { by: SIGNER[a] ?? "operations-manager",
      date: day },
    ...(ASKED.includes(a) ? { clientApproval: { name: "Noor Owner",
      role: "client-owner", date: day, proof: "chat" } } : {}) };
  const doc = { client: CLIENT, jobNumber: job, envelope,
    body: f["body"] };
  const r = await createCited(kit.ports.store, CLIENT, doc as never);
  if (!r.ok) throw new Error(`${a}: ${r.message}`);
}

/** Sample picture documents filed only as inputs would tell the gate
 * that the order went through concept pictures: they are taken away. */
export async function dropSamplePictures(kit: HostKit) {
  const rig = { client: CLIENT, ports: { store: kit.ports.store } };
  for (const a of ["concept-cards", "concept-preview", "website-concept",
    "website-concept-pictures"]) {
    await dropOtherStandIns(rig as never, a);
  }
}

/** The client confirms the brief: the signed client-brief with the
 * client's own approval is put on the job (LEDGER 4re), and with it the
 * full intake list the payment door reads (5dp). */
export async function seedBrief(kit: HostKit, job: string,
  order: string) {
  await seedOne(kit, job, "client-brief", 0);
  await giveList(kit.ports.store, CLIENT, order, "website");
}

/** Puts the signed-off documents a website build needs on the job.
 * With `brief: false` the client-brief is left out: the intake is not
 * complete and the brief is not confirmed (LEDGER 4re). */
export async function seedNeeds(kit: HostKit, job: string,
  brief = true) {
  for (const [i, a] of NEEDS.entries()) {
    if (a === "client-brief" && !brief) continue;
    await seedOne(kit, job, a, i);
  }
  await dropSamplePictures(kit);
}

/** The owner's price table of a test world: a test sets the price the
 * product leaves empty (LEDGER 4qq). `null` leaves it empty. */
export const TEST_PRICE = "2500.00";

/** The world: the kit, the seats, the job and the sign-up order. With
 * `brief: false` the brief is unconfirmed; with `price: false` no price
 * is set (LEDGER 4re, 4qq). With `list: true` the order's intake list is
 * filed too, one answer short while the brief is unconfirmed (5dp). */
export async function jobWorld(o: { brief?: boolean;
  price?: boolean; list?: boolean;
  /** Only what can really exist before payment: no work, no
   * document (LEDGER 5dw). */
  before?: boolean } = {}) {
  process.env["MARKETING_SIGNUP_DEMO_TIERS"] = "1";
  const folder = mkdtempSync(path.join(tmpdir(), "web-delivery-"));
  mkdirSync(folder, { recursive: true });
  const prices = path.join(folder, "prices.json");
  // frozen test prices (5ca: the real table holds none); a test adds
  // a website price on top of them
  const own = JSON.parse(readFileSync(path.join(import.meta.dirname,
    "..", "..", "..", "packages", "signup", "tests", "fixtures",
    "prices.json"), "utf8"));
  writeFileSync(prices, JSON.stringify(o.price === false ? own
    : { ...own, website: TEST_PRICE }));
  process.env["MARKETING_PRICES_FILE"] = prices;
  delete (globalThis as { __signup?: unknown }).__signup;
  writeFileSync(path.join(folder, "decisions.json"), JSON.stringify({
    client: CLIENT, people: {
      owner: person("u-owner-9", "Noor Owner", "client-owner"),
      member: person("u-member-3", "Sami Member", "client-member") } }));
  process.env["MARKETING_RUN_FOLDER"] = folder;
  const kit = await hostKit();
  const at = new Date().toISOString();
  const s = kit.ports.store;
  await s.create(OPERATOR, "client-number", { client: OPERATOR, n: 12,
    owner: CLIENT, at });
  await s.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: true, createdAt: at });
  await s.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Kestrel Bakery", email: "owner@kestrel.example",
    mobile: "+971500000000", createdAt: at });
  const w = await world(kit);
  const start = uaeDayAt();
  const chosen = await w.flow.choose(CLIENT, "lean", { start, days: 45 },
    "website");
  if (!chosen.ok) throw new Error(chosen.message);
  const orderId = marketingPeriodOrderId(CLIENT,
    marketingPeriodFrom(start, 45)!);
  // the pick opened the job, named by the order (LEDGER 4lm step 1)
  if (!chosen.job) throw new Error("the pick opened no job");
  const j = { job: { number: chosen.job } };
  if (!o.before) await seedNeeds(kit, j.job.number, o.brief !== false);
  // a confirmed brief is the client's yes, kept on the order (5dw)
  if (!o.before && o.brief !== false) {
    await sayYes(kit.ports.store, CLIENT, orderId, 20);
  }
  if (o.list) {
    await giveList(kit.ports.store, CLIENT, orderId, "website",
      o.brief === false ? ["goal"] : []);
  }
  return { kit, w, orderId, job: j.job.number,
    owner: await seatOf(kit, "owner"), member: await seatOf(kit, "member"),
    operator: await seatOf(kit, "operator") };
}

/** Puts the payment on an order, or takes it off again: made work is
 * shown only for a paid order (LEDGER 5dw). */
type JobKit = Awaited<ReturnType<typeof jobWorld>>["kit"];
export async function markPaid(kit: JobKit, order: string, paid = true) {
  const s = kit.ports.store;
  const had = await s.get(CLIENT, "signup-order", order);
  if (!had.ok) throw new Error(had.message);
  const { paidAt: _was, ...rest } = had.record;
  const r = await s.replace(CLIENT, "signup-order", { ...rest,
    ...(paid ? { state: "paid" as const,
      paidAt: new Date().toISOString() }
      : { state: "awaiting-payment" as const }) }, had.version);
  if (!r.ok) throw new Error(r.message);
}
