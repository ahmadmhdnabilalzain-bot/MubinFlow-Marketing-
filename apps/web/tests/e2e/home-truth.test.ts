// A live walk of the states an order goes through, on the real app and
// its real records: the home, orders, job, waiting and plan screens say
// the same thing and carry the next action. HOME_TRUTH_WALK=<file>
// writes what was read.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { payOrder } from "../concept-seed";
import { loadFixture } from
  "../../../../packages/contract/tests/marketing-fixture";
import { passFloor } from
  "../../../../packages/marketing/tests/marketing/floor-kit";
import { REQUIRED_CHECKS } from "@payroll/marketing-site-check/bar";
import { marketingFileSiteBar, marketingFinalApproval,
  marketingRecordAsset } from "@payroll/marketing/marketing";
import { giveList } from
  "../../../../packages/signup/tests/list-kit";
import { seedBrief, seedNeeds } from "../job-world";
import { yesAsStored } from "./answer-kit";
import { deliverSiteZip } from "../../src/server/zip-deliver";
import { all, chromium, CLIENT, jobWorld, moveOn, save, walk,
  type World } from "./home-truth-kit";

const log: string[] = [];
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let world: World;
const PAGE = Buffer.from("<!doctype html>\n<html lang=\"en\" dir=\"ltr\">"
  + "<head><title>Kestrel Bakery</title><meta property=\"og:image\" "
  + "content=\"/share.png\"></head><body>"
  + "<h1>Kestrel Bakery</h1><p>Kestrel Bakery bakes bread and cakes in "
  + "Dubai, every day.</p></body></html>");

beforeAll(async () => {
  process.env["MARKETING_ZIPS_DIR"] = mkdtempSync(
    path.join(tmpdir(), "walk-zips-"));
  browser = await chromium.launch();
  world = await jobWorld({ before: true, list: true });
  await world.kit.close();
}, 120_000);
afterAll(async () => {
  await browser?.close();
  save(process.env["HOME_TRUTH_WALK"], log);
});

const AGENT = { kind: "agent", id: "operations-manager" } as const;

/** The build, its floor, the client's approval and the site bar: what
 * a delivery needs, filed by the services that file them. */
async function built(k: Parameters<Parameters<typeof moveOn>[0]>[0]) {
  const b = loadFixture("website-build");
  const now = () => new Date().toISOString();
  const env = { store: k.ports.store, now };
  const at = { client: CLIENT, jobNumber: world.job };
  await k.ports.store.create(CLIENT, "document", { ...at, envelope: {
    ...(b["envelope"] as object), client: CLIENT, version: 10 },
    body: b["body"] } as never);
  await passFloor(env, CLIENT, world.job, 10);
  const a = await marketingFinalApproval(env, { kind: "client",
    id: "u-owner-9" }, { ...at, version: 10, at: now(),
    approvedBy: { name: "Noor Owner", role: "client-owner" },
    proof: "the approve button on the job page" });
  if (!a.ok) throw new Error(a.message);
  const win = Array.from({ length: 21 }, (_, i) => [String(i + 1),
    ["win", "tie", "win"]]);
  const bar = await marketingFileSiteBar(env, AGENT, { ...at, version: 10,
    at: now(), results: REQUIRED_CHECKS.map((id) => ({ id,
      status: "PASS", evidence: "measured" })),
    cold: { sites: ["a", "b", "c"], scores: Object.fromEntries(win) },
  } as never);
  if (!bar.ok) throw new Error(bar.message);
}

/** The site handed over as a zip, by the delivery the app runs. */
async function deliver(k: Parameters<Parameters<typeof moveOn>[0]>[0]) {
  await built(k);
  await marketingRecordAsset(k.ports.store, { client: CLIENT,
    jobNumber: world.job, path: "share.png", origin: "made",
    model: "nano_banana_3", route: "fal", loop: "loop-0001",
    at: new Date().toISOString() });
  await k.ports.store.create(CLIENT, "job-hosting", { client: CLIENT,
    jobNumber: world.job, host: "none-yet", domain: "kestrel-bakery.ae",
    registrar: "not yet chosen", dnsHolder: "unknown",
    at: new Date().toISOString(),
    by: { kind: "client", id: "u-owner-9" } } as never);
  const d = await deliverSiteZip(k, { client: CLIENT, job: world.job,
    // no graphics card where tests run: the page check has its own tests
    pageRate: async () => [],
    version: 10, name: "Kestrel Bakery", files: [{ path: "index.html",
      bytes: PAGE }, { path: "share.png",
      bytes: Buffer.from([0x89, 0x50, 0x4e, 0x47]) }], qa: async () => [],
    reports: { scan: "x".repeat(200), audit: "y".repeat(200) } });
  if (!d.ok) throw new Error(d.message);
}

/** The website list of the made-up client, short of the named lines. */
const answers = (without: string[]) => moveOn((k) => giveList(
  k.ports.store, CLIENT, world.orderId, "website", without));

/** An unpaid order: no made work, no tier name, no date ahead. */
function nothingMade(en: Record<string, string>) {
  expect(en["home"]).not.toMatch(
    /pictures were made|concepts are ready|Your site was built/i);
  expect(en["home"]).toContain("Website");
  expect(en["home"]).not.toMatch(/Set-up steps done/);
  expect(all(en)).not.toMatch(/\bLean\b|→/);
}

describe("a walk of the order's states", () => {
  it("unpaid, answers missing: waiting for them, no payment", async () => {
    await answers(["goal"]);
    const { en } = await walk(browser, world.job, "incomplete", 3184, log);
    for (const n of ["home", "orders", "job", "waiting", "plan"]) {
      expect(en[n], n).toMatch(/Waiting for your answers/i);
      expect(en[n], n).toMatch(/needed before you can pay: 1\./);
      expect(en[n], n).toMatch(/Answer now/i);
    }
    expect(all(en)).not.toMatch(/Waiting for (your )?payment/i);
    expect(all(en)).not.toMatch(/Go to payment|study goes on/i);
    expect(all(en)).not.toMatch(/Pay in full, so/i);
    expect([en["orders"], en["job"], en["plan"]].join("\n"))
      .not.toMatch(/In progress/);
    nothingMade(en);
    expect(en["home"]).not.toMatch(/approved your brief/i);
    expect(en["home"]).toMatch(/Questions for me\s+1\b/);
  }, 400_000);
  it("unpaid: one state everywhere, with the payment", async () => {
    await answers([]);
    // the yes comes after the whole list (LEDGER 5dp)
    await moveOn((k) => seedBrief(k, world.job, world.orderId));
    // and names the list as it reads back after a reload
    await moveOn((k) => yesAsStored(k.ports.store, CLIENT, "website"));
    const { en } = await walk(browser, world.job, "unpaid", 3181, log);
    for (const n of ["home", "orders", "job", "waiting", "plan"]) {
      expect(en[n], n).toMatch(/Waiting for (your )?payment/i);
    }
    // the home bar lists later steps: only its current one is checked
    expect([en["orders"], en["job"], en["plan"]].join("\n"))
      .not.toMatch(/In progress/);
    expect(all(en)).not.toMatch(/Your order is paid/);
    expect(all(en)).not.toMatch(/as soon as you have looked/);
    expect(all(en)).not.toMatch(/study goes on|Waiting for your answers/i);
    expect(en["home"]).toMatch(/Go to payment/);
    expect(en["home"]).not.toMatch(/Something waits/);
    expect(en["job"]).not.toMatch(/Approve this version/);
    nothingMade(en);
    expect(en["home"]).toMatch(/Questions for me\s+0\b/);
    expect(en["home"]).toMatch(/Work starts as soon as you pay\./);
  }, 400_000);
  it("paid: nothing owed, work under way", async () => {
    await moveOn(async (k) => {
      await payOrder(k, world.orderId);
      await seedNeeds(k, world.job, false);
    });
    const { en } = await walk(browser, world.job, "paid", 3182, log);
    expect(all(en)).not.toMatch(/Waiting for (your )?payment/i);
    expect(en["orders"]).toMatch(/In progress/);
    expect(en["home"]).toMatch(/Set-up steps done/);
  }, 400_000);
  it("delivered by zip: reads delivered, never no reply", async () => {
    await moveOn(deliver);
    const { en } = await walk(browser, world.job, "delivered", 3183, log);
    expect(en["orders"]).toMatch(/Delivered/);
    expect(all(en)).not.toMatch(/no reply|Go to payment/i);
    expect(en["job"]).not.toMatch(
      /minutes left|Ask for this change|Approve this version/i);
    expect(en["home"]).not.toMatch(/Now\n\(Now\)/);
  }, 400_000);
});
