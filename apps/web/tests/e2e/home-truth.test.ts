// A live walk of the states an order goes through, on the real app: the
// home, orders, job, waiting and plan screens say the same thing and
// carry the next action. HOME_TRUTH_WALK=<file> writes what was read.
import { writeFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { jobWorld, CLIENT } from "../job-world";
import { payOrder } from "../concept-seed";
import { kit as hostKit } from "../../src/server/host";
import { chromium, mainText, signInAs, startApp, type Server }
  from "./kit";

const OUT = process.env["HOME_TRUTH_WALK"];
const log: string[] = [];
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let world: Awaited<ReturnType<typeof jobWorld>>;

type State = "unpaid" | "paid" | "delivered" | "closed";

/** The folder, once the app that held it has gone. */
async function freed() {
  for (let i = 0; ; i++) {
    try { return await hostKit(); } catch (e) {
      if (i > 60) throw e;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

/** Moves the one world on to the state, then lets the app have it. */
async function reach(state: State) {
  delete (globalThis as { __mubin?: { kit?: unknown } }).__mubin?.kit;
  delete (globalThis as { __signup?: unknown }).__signup;
  const k = await freed();
  if (state === "paid") await payOrder(k, world.orderId);
  if (state === "delivered" || state === "closed") {
    const r = await k.ports.store.create(CLIENT, "job-history", {
      client: CLIENT, jobNumber: world.job,
      seq: state === "delivered" ? 100 : 101, kind: state,
      at: new Date().toISOString(), by: { kind: "person", id: "u-op" },
      what: "walk" } as never);
    if (!r.ok) { await k.close(); throw new Error(r.message); }
  }
  await k.close();
}

/** Each screen's words, as a client reads them. */
async function screens(app: Server, lang: "en" | "ar") {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 } });
  const page = await ctx.newPage();
  await signInAs(page, app.url, "owner");
  await ctx.addCookies([{ name: "mf_locale", value: lang,
    url: app.url }]);
  const out: Record<string, string> = {};
  for (const [name, route] of [["home", "/client"],
    ["orders", "/client/orders"], ["job", `/client/job/${world.job}`],
    ["waiting", "/client/waiting"], ["plan", "/client/plan"]]) {
    await page.goto(app.url + route!);
    out[name!] = (await mainText(page)).replace(/\n{2,}/g, "\n");
  }
  await ctx.close();
  return out;
}

beforeAll(async () => {
  browser = await chromium.launch();
  world = await jobWorld();
  await world.kit.close();
}, 120_000);
afterAll(async () => {
  await browser?.close();
  if (OUT) writeFileSync(OUT, `${log.join("\n")}\n`);
});

async function walk(state: State, port: number) {
  await reach(state);
  const app = await startApp(process.env["MARKETING_RUN_FOLDER"]!, port);
  try {
    const seen = { en: await screens(app, "en"),
      ar: await screens(app, "ar") };
    for (const [lang, pages] of Object.entries(seen)) {
      for (const [name, text] of Object.entries(pages)) {
        log.push(`== ${state} / ${lang} / ${name}`, text.slice(0, 900));
      }
    }
    return seen;
  } finally { app.stop(); }
}

const all = (p: Record<string, string>) => Object.values(p).join("\n");

describe("a walk of the order's states", () => {
  it("unpaid: one state everywhere, with the payment", async () => {
    const { en } = await walk("unpaid", 3181);
    for (const n of ["home", "orders", "job", "waiting", "plan"]) {
      expect(en[n], n).toMatch(/Waiting for (your )?payment/i);
    }
    // the home bar lists later steps: only its current one is checked
    expect([en["orders"], en["job"], en["plan"]].join("\n"))
      .not.toMatch(/In progress/);
    expect(all(en)).not.toMatch(/Your order is paid/);
    expect(en["home"]).not.toMatch(/final approval\nOpen/);
    expect(en["job"]).not.toMatch(/Approve this version/);
    expect(all(en)).not.toMatch(/as soon as you have looked/);
    expect(en["home"]).toMatch(/Go to payment/);
    expect(en["home"]).not.toMatch(/Something waits/);
  }, 400_000);
  it("paid: nothing owed, work under way", async () => {
    const { en } = await walk("paid", 3182);
    expect(all(en)).not.toMatch(/Waiting for (your )?payment/i);
    expect(en["orders"]).toMatch(/In progress/);
  }, 400_000);
  it.each([["delivered", 3183], ["closed", 3184]] as const)(
    "%s: the order says so and asks nothing", async (state, port) => {
      const { en } = await walk(state, port);
      expect(en["orders"]).toMatch(new RegExp(state, "i"));
      expect(en["orders"]).not.toMatch(/Go to payment/);
      expect(en["home"]).not.toMatch(/Now\n\(Now\)/);
      expect(en["job"]).not.toMatch(/building your site|minutes left/i);
    }, 400_000);
});
