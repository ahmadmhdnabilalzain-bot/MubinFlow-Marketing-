// One unpaid order with a full list on the production wiring, a
// stand-in model and HTTP that count every call, and each door of the
// host that can start work (LEDGER 5dw).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { vi } from "vitest";
import { marketingAdsFormFields, marketingPeriodKey }
  from "@payroll/contract";
import { marketingFixture } from "@payroll/marketing/marketing";
import { runJobs } from "@payroll/marketing-worker-service";
import { hostServices, machinesOf, orderStarter, wiringOf } from "../src";
import { adsFormStore } from "../src/ads-form";
import { jobsEnv } from "../src/runner-steps";
import { searchFormRecords, writeSearchForm } from "../src/search-form";
import { serviceHost } from "../src/service-host";
import { socialFormRecords, writeSocialForm } from "../src/social-form";
import { putPasses } from "../src/worker";
import { giveAdFiles } from "./ads-files-kit";
import { agreedYes } from "./ads-agreed";
import { CLIENT } from "./kit";
import { listStandIn } from "./list-stand";
import { world } from "./order-world";

process.env["MARKETING_PRICES_FILE"] = path.join(
  fs.mkdtempSync(path.join(os.tmpdir(), "ud-")), "prices.json");
fs.writeFileSync(process.env["MARKETING_PRICES_FILE"], JSON.stringify({
  website: "2500.00", "organic-social-1": "900.00",
  "search-optimisation": "1200.00", "logo-identity": "600.00",
  "paid-social": "700.00" }));

export const made = { model: 0, fetch: 0, steps: [] as string[] };
vi.stubGlobal("fetch", async () => {
  made.fetch += 1;
  throw new Error("no network in this test");
});
const session = { run: async () => {
  made.model += 1;
  return { reason: "finished" as const, turns: 1, costMicros: 1,
    usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
} };

type Made = Awaited<ReturnType<typeof world>>;
type H = Made["h"];

/** What the service's own page files before payment is asked. */
async function fileForm(service: string, h: H, order: string) {
  if (service === "organic-social") {
    await writeSocialForm(socialFormRecords(h)!, CLIENT, order, {
      platforms: [{ platform: "instagram", handle: "demo" }],
      goal: "orders", package: 1, languages: ["en", "ar"], dialect: "" });
    const s = await hostServices(h).signup();
    await s.book.saveOrder({ ...(await s.book.order(CLIENT, order))!,
      package: 1 });
  }
  if (service === "search-optimisation") {
    await writeSearchForm(searchFormRecords(h)!, CLIENT, order, {
      site: "demo-bakery.ae", sector: "food", areas: ["dubai"],
      goals: ["calls"], languages: ["en"] });
  }
  if (service !== "paid-social") return;
  await giveAdFiles(h, CLIENT);
  const f = new FormData();
  for (const [k, v] of Object.entries({ platform: "meta",
    "meta-page": "yes", goal: "awareness", emirate: "dubai",
    language: "english", budget: "5000" })) f.append(k, v);
  const r = await adsFormStore(h.db, h.time.iso).save(CLIENT, order,
    marketingAdsFormFields(f));
  if (!r.ok) throw new Error("the ads form was refused");
  await agreedYes(h, order, 5000);
}

async function wire(service: string, dir: string, h: H) {
  if (service === "paid-social") {
    Object.assign(h.config.vendors.zernio, { on: true, live: true,
      keySecret: "k" });
    vi.spyOn(h.vault, "open").mockResolvedValue("test-key" as never);
  }
  const table = await h.operator.costTable({ userId: "u-op", name: "Op",
    role: "operator" }, marketingFixture("cost-table"));
  if (!table.ok) throw new Error(table.message);
  const w = await wiringOf(h, { MARKETING_ORDERS_DIR: dir,
    MF_JOBS_ROOT: `${dir}/j`, MARKETING_SOCIAL: "on",
    MARKETING_SOCIAL_DIR: `${dir}/s`, MARKETING_SEARCH_OUT: `${dir}/q` },
  { session });
  if (w.order) {
    w.order.flow = { main: async (a: string[]) => {
      made.steps.push(`flow ${a.join(" ")}`); } };
    w.order.makers = new Proxy({}, { get: (_t, step: string) =>
      async () => { made.steps.push(step); return { records: [] }; } });
  }
  return w;
}

/** The records a walk of an opened client reads. */
async function openClient(h: H, period: string) {
  for (const [c, f] of [["period-budget", "period-budget"],
    ["profile", "client-profile"], ["settings", "client-settings"],
    ["content-choice", "content-choice"], ["scope", "scope"]] as const) {
    const r = await h.ports.store.create(CLIENT, c, {
      ...marketingFixture(f), client: CLIENT,
      ...(c === "period-budget" || c === "scope" ? { period } : {}),
    } as never);
    if (!r.ok) throw new Error(`${c}: ${r.message}`);
  }
  await h.openClient(CLIENT, { userId: "u-owner", name: "Owner",
    role: "client-owner" });
}

export async function unpaid(service: string) {
  Object.assign(made, { model: 0, fetch: 0, steps: [] });
  let dir = "";
  const w = await world(service, async (d, _t, h) => {
    dir = d;
    return wire(service, d, h);
  }, { session: session as never },
  ({ h, order }) => fileForm(service, h, order));
  await listStandIn(w.h, CLIENT, w.order, service);
  const order = (await w.s.book.order(CLIENT, w.order))!;
  const period = marketingPeriodKey(order.period as never);
  await openClient(w.h, period);
  return { ...w, dir, period };
}

type World = Awaited<ReturnType<typeof unpaid>>;

/** A walk places its run and waits, so a worker runs beside it. */
export async function walk(w: World, owner: string) {
  const going = serviceHost(w.h).walk({ client: CLIENT,
    period: w.period, owner, maxRuns: 1, parallel: 1 });
  let done = false;
  void going.finally(() => { done = true; });
  for (let i = 0; i < 100 && !done; i += 1) {
    await w.round();
    await new Promise((r) => setTimeout(r, 50));
  }
  if (!done) throw new Error("the walk did not end");
  return going;
}

/** Every queue kind, the clock's passes, the walk, the order starter
 * and the jobs table: all that can start work for the order. */
export async function everyDoor(w: World, owner = "unpaid") {
  const kinds = Object.keys(w.h.queue.handlers).filter((k) =>
    k !== "agent-run" && k !== "payment-callback" && k !== "finish-act");
  for (const kind of kinds) {
    await w.h.queue.enqueue({ client: CLIENT, kind: kind as never,
      key: `door:${kind}`, payload: { order: w.order, day: "2026-12-07",
        platform: "x", post: "p", mark: "1d", piece: "p-1",
        accountId: "a1" } });
  }
  await putPasses(w.h);
  await serviceHost(w.h).runDue!();
  for (let i = 0; i < 6; i += 1) await w.round();
  const walked = await walk(w, owner);
  await (orderStarter(w.h, await machinesOf(w.h, w.wiring, "w")))(CLIENT,
    w.order);
  await runJobs(jobsEnv(w.h, w.wiring, "w"), CLIENT, w.h.time.iso());
  return { kinds, walked };
}

export async function count(w: World, collection: string) {
  const r = await w.h.db.query("select count(*) n from records where "
    + "client = $1 and collection = $2", [CLIENT, collection]);
  return Number(r.rows[0]!.n);
}

export const filesMade = (w: World) => fs.readdirSync(w.dir,
  { recursive: true }).map(String).filter((f) =>
  !f.startsWith(path.join("j", "internal")) && f !== "j");
