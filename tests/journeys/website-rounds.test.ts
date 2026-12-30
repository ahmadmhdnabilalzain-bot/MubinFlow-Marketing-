// The website order's revision rounds, end to end on the real job
// route (LEDGER 4lo, 4qr, 4rk, 4rl, 4rm; row WEB-12): a built site, a
// first round asked in the chat and closed by the maker and the
// reviewer, a fact correction that costs no round, a second round, a
// third ask refused plainly with no round and no price, then seven
// days with no approval: the scheduler asks the client what exactly the
// issue is, once, for the senior seat, and never accepts for them. A
// client who approves is never asked. Fakes only: the chat agent's
// turns are scripted, nothing is paid, no model is called.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARKETING_ROUNDS_TEXT } from "../../packages/contract/src";
import {
  marketingAdjustmentMade, marketingAdjustmentReviewed,
  marketingFinalApproval,
  type MarketingAdjustAgent, type MarketingAdjustAgentTurn,
} from "../../packages/marketing/src/marketing";
import {
  runOrderRules, storeOrderWatch,
} from "../../packages/site-deploy/src";
import { passFloor }
  from "../../packages/marketing/tests/marketing/floor-kit";
import { loadFixture } from "../../packages/contract/tests/marketing-fixture";
import { fileCited }
  from "../../packages/marketing/tests/marketing/services/inputs-kit";
import { jobAct, jobOf } from "../../apps/web/src/server/data/mine-job";
import { CLIENT, jobWorld } from "../../apps/web/tests/job-world";
import { payOrder } from "../../apps/web/tests/concept-seed";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
const here = process.cwd();
beforeAll(async () => {
  // the app loads its server files from the folder it runs in
  process.chdir(new URL("../../apps/web", import.meta.url).pathname);
  w = await jobWorld();
}, 120_000);
afterAll(async () => { await w?.kit.close(); process.chdir(here); });

const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};
const view = async () => {
  const r = await jobOf(w.owner, CLIENT, w.job);
  if (!r.ok) throw new Error(r.message);
  return r.value;
};
const slot = globalThis as unknown as { __mubinAdjust?:
  MarketingAdjustAgent };
const script = (turns: MarketingAdjustAgentTurn[]) => {
  let n = 0;
  slot.__mubinAdjust = async () => {
    const t = turns[n++];
    if (!t) throw new Error("the script ran out");
    return t;
  };
};
const say = (words: string) => jobAct(w.owner, CLIENT, w.job, "adjustSay",
  form({ words }));
const ASK = (what: string, target: string) => ({
  say: `I will ${what}. Shall I go ahead?`, request: what,
  points: [{ target, change: what }] });
const YES = { say: "Done: I have passed it on.", confirmed: true };
const maker = { kind: "agent", id: "web-developer" } as const;
const checker = { kind: "agent", id: "quality-reviewer" } as const;
const DAY = 86_400_000;

/** A round asked in the chat, confirmed, made and reviewed. */
async function round(n: number, what: string, target: string) {
  script([ASK(what, target), YES]);
  expect((await say(what)).ok).toBe(true);
  expect((await say("yes")).ok).toBe(true);
  expect((await view()).rounds).toHaveLength(n);
  const k = { client: CLIENT, job: w.job, round: n };
  const env = { store: w.kit.ports.store,
    now: () => new Date().toISOString() };
  expect((await marketingAdjustmentMade(env, k, maker, what)).ok)
    .toBe(true);
  const r = await marketingAdjustmentReviewed(env, k, checker, "approved",
    what);
  expect(r.ok && r.backToClient).toBe(true);
  expect((await view()).rounds[n - 1]?.done).toBe(true);
}

/** The scheduler's order rules, as of `at`, over this order. */
function rules(at: number, clientActed: boolean, since = Date.now()) {
  const sent: string[] = [];
  const store = w.kit.ports.store;
  const records = new Map<string, unknown>();
  const watch = storeOrderWatch(store, async () => ({
    waiting: !clientActed, waitingSince: new Date(since)
      .toISOString(), lastClientActionAt: new Date(since)
      .toISOString() }));
  return { sent, records, watch,
    run: () => runOrderRules({ store, now: () => new Date(at)
      .toISOString() }, CLIENT, watch, { get: async <T,>(c: string,
      k: string) => records.get(`${c}|${k}`) as T | undefined,
    put: async (c: string, k: string, v: unknown) => {
      records.set(`${c}|${k}`, v);
    } }) };
}

describe("the website's revision rounds (WEB-12)", () => {
  it("refuses a change before there is a build", async () => {
    script([ASK("make the phone larger", "header")]);
    expect(await say("bigger phone")).toMatchObject({ ok: false,
      code: "no-build" });
  });
  it("round 1: asked, said back, confirmed, made, reviewed, back to "
    + "the client", async () => {
    const f = loadFixture("website-build");
    const { release: _r, ...base } = f["envelope"] as { release?: unknown };
    const build = { client: CLIENT, jobNumber: w.job, envelope: { ...base,
      client: CLIENT, version: 40, status: "signed-off",
      signOff: { by: "operations-manager", date: "2027-07-01" } },
      body: f["body"] };
    // what the build cites is filed first, as the store asks
    await fileCited(w.kit.ports.store as never, CLIENT, build as never);
    const put = await w.kit.ports.store.create(CLIENT, "document",
      build as never);
    expect(put.ok ? "" : put.message).toBe("");
    await payOrder(w.kit, w.orderId);
    await round(1, "make the phone number larger", "header");
  });
  it("a fact correction is made at once and uses no round (4rl)",
    async () => {
      const r = await jobAct(w.owner, CLIENT, w.job, "askChange",
        form({ request: "Our phone number is 050 111 2222" }));
      expect(r).toMatchObject({ ok: true });
      expect((await view()).rounds).toHaveLength(1);
    });
  it("round 2 is the last included", async () => {
    await round(2, "make the logo larger", "logo");
  });
  it("the third ask opens no round, says so in both languages and "
    + "prices nothing", async () => {
    script([ASK("make the menu larger", "menu")]);
    expect((await say("and the menu too")).ok).toBe(true);
    const st = await w.kit.ports.store.get(CLIENT, "adjust-chat", w.job);
    const last = st.ok ? st.record.turns.at(-1)?.text : "";
    expect(last).toContain(MARKETING_ROUNDS_TEXT.used.en);
    expect(last).toContain(MARKETING_ROUNDS_TEXT.used.ar);
    const v = await view();
    expect(v.rounds).toHaveLength(2);
    expect(v.requestRoutings).toEqual([]);
  });
  it("seven days after round 2 with no approval the client is asked "
    + "what exactly the issue is, once, for the senior seat", async () => {
    const closed = (await view()).rounds.at(-1);
    expect(closed?.done).toBe(true);
    const base = Date.now();
    // the order waits for the client's approval since round 2 closed
    const early = rules(base + 3 * DAY, false);
    await early.run();
    const msgs = async () => {
      const m = await w.kit.ports.store.list(CLIENT, "client-message");
      return m.ok ? m.records.map((x) => x.record.reason) : [];
    };
    expect(await msgs()).not.toContain("ask-issue");
    const late = rules(base + 8 * DAY, false);
    await late.run();
    await late.run();
    const asked = (await msgs()).filter((x) => x === "ask-issue");
    expect(asked).toHaveLength(1);
    const q = late.records.get(`senior-queue|${CLIENT}/${w.orderId}/issue`);
    expect(q).toMatchObject({ seat: "account-manager", status: "open" });
    const ap = await w.kit.ports.store.list(CLIENT, "job-approval");
    expect(ap.ok && ap.records).toEqual([]);
  });
  it("a client who approves is never asked", async () => {
    // nine days on: after the question, the client approves
    const at = new Date(Date.now() + 9 * DAY).toISOString();
    const env = { store: w.kit.ports.store, now: () => at };
    await passFloor(env, CLIENT, w.job, 40);
    const ap = await marketingFinalApproval(env, { kind: "client",
      id: "owner" }, { client: CLIENT, jobNumber: w.job, version: 40,
      at, approvedBy: { name: "Layla",
        role: "founder" }, proof: "chat" });
    expect(ap.ok ? "" : `${ap.code}: ${ap.message}`).toBe("");
    const facts = await rules(Date.now() + 30 * DAY, true).watch
      .facts(CLIENT);
    expect(facts[0]?.approved).toBe(true);
  });
});
