import { EventEmitter } from "node:events";
import { PassThrough, Writable } from "node:stream";
// Every line a client gets over 40 days, with its day, on the runner, the
// queue and the worker service of the host; only the model and the network
// are stand-ins. A rig to run by hand, not a test of the suite:
//   ZZ_MODE=cannot|silent|fault|client npx vitest run lines-rig
// ZZ_SETUP=1 files the client's set-up records (else from day 12 a line
// says their records cannot be read).
// cannot: an agent refuses; silent: it says nothing; fault: our own call
// throws; client: the read-back is never confirmed.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import { runnerTick } from "../src/runner";
import { runnerSteps } from "../src/runner-steps";
import { wiringOf } from "../src/runner-wiring";
import { CLIENT, hand } from "./kit";
import { world } from "./order-world";
import { giveAdFiles } from "./ads-files-kit";
import { BEFORE, folders, tmp } from "./six-orders-world";
import { queuedMessages }
  from "../../worker-service/src/client-messages";
import "../../../tools/lib/gate-testkit.mjs";
import { pageOf } from "../../../tools/lib/readback-testkit.mjs";
import { factsOf } from "../../../tools/lib/read-back.mjs";
import { answerReadBack } from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { marketingFixture } from "@payroll/marketing/marketing";
import { useSpawn } from "../../../tools/lib/claude-spawn.mjs";
import { fakeSeat } from "../../../tools/lib/door-ab-fake.mjs";

const HOUR = 3_600_000;
let asked = 0;
/** The agents' model too is a stand-in: asked to research it finds
 * nothing, and says so as its rules ask; every other run just ends. */
const MODE = process.env["ZZ_MODE"] ?? "cannot";
const SESSION = { run: async (r: any) => {
  if (MODE === "fault") throw new Error("our fault: the session broke");
  if (r.tools.some((t: { name: string }) => t.name === "findings")) {
    await r.dispatch("findings", { findings: [] });
  }
  return { reason: "finished" as const, turns: 1, costMicros: 0,
    usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 } };
} };

/** A command that fails ends with a failed exit, as a real one does:
 * one that never ends leaves its caller waiting for ever. */
function failingSpawn() {
  const p = Object.assign(new EventEmitter(), { stdout: new PassThrough(),
    stderr: new PassThrough(), stdin: new Writable({
      write(_b, _e, cb) { cb(); },
      final(cb) {
        p.stderr.end("our fault: the call broke"); p.stdout.end();
        setImmediate(() => p.emit("close", 1)); cb();
      } }) });
  return p;
}

beforeAll(() => {
  // invented amounts for every service: the repository's table prices
  // the social packages only, and an unpriced order stops at payment
  const prices = path.join(tmp(), "prices.json");
  fs.writeFileSync(prices, JSON.stringify(Object.fromEntries(
    ["website", "logo-identity", "organic-social-1", "search-optimisation",
      "paid-social"].map((k) => [k, "100.00"]))));
  process.env["MARKETING_PRICES_FILE"] = prices;
  // the model command: never the real process. It takes what it is given
  // to work from, as a seat does, and refuses to make anything
  const answering = fakeSeat((m: string) => { asked += 1;
    if (MODE === "silent") return "";
    return m.includes("Say whether you received it")
      ? '{"settled":true,"words":"I work from it."}'
      : "I cannot do this in this run."; });
  useSpawn(MODE === "fault" ? failingSpawn : answering);
  vi.stubGlobal("fetch", async () => {
    throw new Error("no network in the weekly run");
  });
});
afterAll(() => {
  useSpawn(null);
  vi.unstubAllGlobals();
});

/** Stand-in writers: the review is held, so no real page is made. */
function standInPages(wiring: Awaited<ReturnType<typeof wiringOf>>,
  file: string) {
  wiring.readBack!.page = async () => ({ en: "A stand-in page.",
    ar: "صفحة تجريبية." });
  wiring.readBack!.orders!.seat = () => async (a) => {
    if (MODE === "silent") return { text: "" };
    if (MODE === "fault") throw new Error("our fault: the seat broke");
    // withheld: the confirmation is asked for and never comes
    // the account manager takes the page written for them, or does not
    if (a.system.includes("Confirm or not")) {
      return { text: '{"settled":true,"words":"I take the page."}' };
    }
    const f = factsOf(JSON.parse(fs.readFileSync(file, "utf8")));
    return { text: JSON.stringify({ summary: pageOf(f), facts: f }) };
  };
}

/** The set-up records a signed-up client has, from the contract's own
 * samples: without them the service reads the client as unreadable. */
async function setUp(h: { ports: { store: any } }) {
  for (const [kept, name] of [["profile", "client-profile"],
    ["switch", "switch"], ["settings", "client-settings"],
    ["content-choice", "content-choice"]] as const) {
    await h.ports.store.create(CLIENT, kept,
      { ...marketingFixture(name), client: CLIENT });
  }
}

/** One order from sign-up to where three days of the runner leave it. */
async function drive(service: string) {
  const dirs = folders();
  const clock = hand();
  const w = await world(service, (_d, _t, h) => {
    // the till sells only what is connected: the Zernio connector is on
    // for the ads order, and its key reads; the run has no network
    if (service === "paid-social") {
      Object.assign(h.config.vendors.zernio, { on: true, live: true,
        keySecret: "k" });
      vi.spyOn(h.vault, "open").mockResolvedValue("test-key" as never);
    }
    return wiringOf(h, dirs, { session: SESSION });
  }, { now: clock, session: SESSION }, async (paying) => {
    // the ads order's own picture and film, added on its form
    if (service === "paid-social") await giveAdFiles(paying.h, CLIENT);
    await BEFORE[service]?.(paying);
    // with it, a website order's job did not return after the read-back
    // was confirmed: not traced yet
    if (process.env["ZZ_SETUP"]) await setUp(paying.h);
  });
  expect(await w.s.callback(w.ev.body, w.ev.signature))
    .toMatchObject({ ok: true });
  standInPages(w.wiring, path.join(dirs.MARKETING_ORDERS_DIR, CLIENT,
    "order.json"));
  const steps = runnerSteps(w.h, w.wiring, "weekly");
  const { createService, supportHook } = await import(
    "@payroll/marketing-worker-service");
  const { serviceHost } = await import("../src/service-host");
  const { jobPorts } = await import("../src/job-ports");
  const svc = createService({ host: serviceHost(w.h),
    jobs: jobPorts(w.h, w.wiring), owner: "svc",
    records: pgRecords(w.h.db, w.h.time.iso) });
  let ticked = 0, tickErr = "";
  const start = Date.parse(w.h.time.iso());
  const got = new Map<string, { day: number; kind: string; en: string }>();
  const collect = async () => {
    for (const m of await queuedMessages(pgRecords(w.h.db, w.h.time.iso),
      CLIENT)) {
      if (!got.has(m.key)) got.set(m.key, { day: Math.floor((Date.parse(
        w.h.time.iso()) - start) / (24 * HOUR)), kind: m.kind, en: m.en });
    }
  };
  let confirmed = false;
  for (let i = 0; i < 160; i += 1) {
    await w.round().catch(() => undefined);
    await runnerTick(w.h, steps, "weekly").catch(() => undefined);
    await svc.tick().then(() => { ticked += 1; },
      (e) => { tickErr = String(e.message).slice(0, 200); });
    await w.round().catch(() => undefined);
    await collect();
    // the client confirms the read-back on day 2, except when they are
    // the ones waited for
    if (!confirmed && i >= 8 && MODE !== "client") {
      confirmed = await answerReadBack(pgRecords(w.h.db, w.h.time.iso),
        CLIENT, w.order, { text: "confirm", by: "u1",
          at: w.h.time.iso(), isWord: () => true })
        .then((x) => x === "confirmed").catch(() => false);
    }
    clock.add(6 * HOUR);
  }
  const rows = (await w.h.db.query("select value from host_kv where area = "
    + "'svc/senior-queue'")).rows.map((r: any) => JSON.parse(r.value).kind);
  await w.h.close();
  return { got: [...got.entries()], rows, confirmed };
}

it.each([...MARKETING_SIGNUP_SERVICES])("%s lines", async (service) => {
  const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const r = await drive(service);
  quiet.mockRestore(); warn.mockRestore();
  process.stdout.write(`LINE ${MODE} ${service} confirmed=${r.confirmed} `
    + `team=${[...new Set(r.rows)].join(",")}\n`);
  for (const [key, m] of r.got) {
    process.stdout.write(`LINE ${MODE} ${service} | d${m.day} | ${m.kind} | `
      + `${key.split("/").slice(1).join("/")} | ${m.en}\n`);
  }
  expect(true).toBe(true);
}, 1_500_000);
