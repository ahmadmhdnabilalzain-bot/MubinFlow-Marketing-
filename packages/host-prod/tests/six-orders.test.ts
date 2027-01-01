// The weekly run (W-APP-SUBMIT): one stand-in order of each service
// that sign-up opens, through the real host on PGlite, its real wiring,
// queue worker and three days of runner ticks. Only the model (command
// and agents' session) and the network are stand-ins, so nothing is paid
// and no page is read. A film has no order of its own at sign-up: it is
// a piece of a social order. ORDERS_PROOF=<file> writes what each order
// came to.
//   npx vitest run tests/six-orders.test.ts
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import { runnerTick } from "../src/runner";
import { runnerSteps } from "../src/runner-steps";
import { wiringOf } from "../src/runner-wiring";
import { CLIENT, hand } from "./kit";
import { world } from "./order-world";
import { giveAdFiles } from "./ads-files-kit";
import { BEFORE, folders, seen, tmp } from "./six-orders-world";
import "../../../tools/lib/gate-testkit.mjs";
import { marketingTalkHold } from "@payroll/marketing/marketing";
import { useSpawn } from "../../../tools/lib/claude-spawn.mjs";
import { fakeSeat } from "../../../tools/lib/door-ab-fake.mjs";
import { pointedReply } from "../../../tools/lib/points-testkit.mjs";
import { usageContext } from "../../../tools/lib/usage.mjs";

/** Every seat start, and those that had no order in hand (5dp). */
const starts = { all: 0, bare: [] as string[] };
const started = () => {
  const held = (globalThis as Record<symbol, any>)[
    Symbol.for("mf.order-words")];
  const { role, step, job } = usageContext();
  starts.all += 1;
  if (!held?.order.getStore()) starts.bare.push(`${role} ${step} ${job}`);
};

const HOUR = 3_600_000;
/** The agents' model too is a stand-in: asked to research it finds
 * nothing, and says so as its rules ask; every other run just ends. */
const SESSION = { run: async (r: any) => {
  started();
  if (r.tools.some((t: { name: string }) => t.name === "findings")) {
    await r.dispatch("findings", { findings: [] });
  }
  return { reason: "finished" as const, turns: 1, costMicros: 0,
    usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 } };
} };
const RECEIVED = "We have your order. Next we send you";
/** A claim that made work is there to be seen. */
const MADE_READY = new RegExp("ready (to look|to see|for you)|"
  + "(month|concept|video|post)s? (is|are) ready", "i");
let asked = 0;
/** Whether the account manager takes the read-back page. */
const reached: string[] = [];
const LINES: string[] = [];

/** Every talk an order's files hold, as "channel state". */
function talksIn(dir: string): string[] {
  const out: string[] = [];
  const look = (v: unknown): void => {
    if (!v || typeof v !== "object") return;
    const t = v as { channel?: unknown; state?: unknown; turns?: unknown };
    if (typeof t.channel === "string" && Array.isArray(t.turns)) {
      out.push(`${t.channel} ${String(t.state)}`);
    }
    Object.values(v).forEach(look);
  };
  // of the settings handed to the host, only some are folders
  if (!path.isAbsolute(dir) || !fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir, { recursive: true }) as string[]) {
    if (f.endsWith(".json")) {
      look(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
    }
  }
  return out;
}

const wrap = (s: string) => s.match(/.{1,74}(\s|$)|.{1,74}/g)!
  .map((l) => `  ${l.trimEnd()}`).join("\n");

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
  useSpawn(fakeSeat((m: string) => { asked += 1; started();
    return m.includes("Say whether you received it")
      ? pointedReply(m, '{"settled":true,"words":"I work from it."}')
      : "I cannot do this in this run."; }));
  vi.stubGlobal("fetch", async (u: unknown) => {
    reached.push(String(u));
    throw new Error("no network in the weekly run");
  });
});
afterAll(() => {
  useSpawn(null);
  vi.unstubAllGlobals();
  const to = process.env["ORDERS_PROOF"];
  if (to) {
    fs.writeFileSync(to, [...LINES, `stand-in model calls: ${asked}; `
      + `network tries, all refused: ${reached.length}`].join("\n") + "\n");
  }
});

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
  });
  expect(await w.s.callback(w.ev.body, w.ev.signature))
    .toMatchObject({ ok: true });
  const steps = runnerSteps(w.h, w.wiring, "weekly");
  const failed = new Set<string>();
  const run = async (turns: number) => {
    for (let i = 0; i < turns; i += 1) {
      for (const t of await runnerTick(w.h, steps, "weekly")) {
        if (t.error) failed.add(`${t.step}: ${t.error}`);
      }
      await w.round();
      clock.add(6 * HOUR);
    }
  };
  await w.round();
  await run(12);
  return { w, last: await seen(w), failed: [...failed], dirs };
}

describe("one stand-in order of each service", () => {
  it.each([...MARKETING_SIGNUP_SERVICES])("%s: paid and worked, and "
    + "nothing fails or waits unsaid", async (service) => {
    const errors: string[] = [];
    const logged = vi.spyOn(console, "error").mockImplementation((...a) => {
      errors.push(a.join(" ").slice(0, 300));
    });
    Object.assign(starts, { all: 0, bare: [] });
    const { w, last, failed, dirs } = await drive(service);
    // every seat the order started had that order in hand
    expect(starts.bare).toEqual([]);
    // the other services' stand-in orders stop before any seat starts
    expect(starts.all > 0).toBe(["website", "organic-social"]
      .includes(service));
    LINES.push(`== ${service}`,
      wrap(`documents: ${last.made.join(", ") || "none"}`),
      wrap(`client told: ${[...new Set(last.told)].join(" | ")
        || "nothing"}`),
      wrap(`team queue: ${last.team.join(", ") || "nothing"}`),
      wrap(`runner failures: ${failed.join(" | ") || "none"}; logged `
        + `errors: ${errors.join(" | ") || "none"}`));
    logged.mockRestore();
    // one start, at payment: nothing waits for the client after it
    expect(last.units.filter((u) => u["kind"] === "website-order-start")
      .map((u) => u["state"])).toEqual(["done"]);
    expect(failed).toEqual([]);
    expect(errors).toEqual([]);
    // every talk, in the store and on the order's files, is confirmed
    expect(await marketingTalkHold(w.h.ports.store, CLIENT)).toBeNull();
    const talks = Object.values(dirs).flatMap(talksIn);
    expect(talks.filter((t) => !t.endsWith(" confirmed"))).toEqual([]);
    LINES.push(wrap(`talks on files: ${talks.join(", ") || "none"}`));
    // no order stops with neither the client nor the team told
    expect(last.told.length + last.team.length).toBeGreaterThan(0);
    // one plain message at payment, and nothing is called ready while
    // only stand-ins could have made it
    expect(last.told.filter((t) => t.startsWith(RECEIVED))).toHaveLength(1);
    expect(last.told.filter((t) => /payment (is )?received/i.test(t)))
      .toEqual([]);
    expect(last.told.filter((t) => MADE_READY.test(t))).toEqual([]);
    if (service === "logo-identity") {
      expect(last.team).toContain("maker-paused (open)");
    }
    await w.h.close();
  }, 200_000);
});
