// The host's gate where a reader and the writer never agree: the manager
// above both rules, both confirm, and the talk is in the store, so a
// stopped run is taken up where it stood.
import { describe, expect, it } from "vitest";
import { marketingTalkOpen, marketingTalkUnheard, marketingTalkCalled,
  marketingTalkCallEnded, marketingTalkWakeAt }
  from "@payroll/engine/marketing";
import { marketingFixture, marketingGateActions, marketingTalkHold }
  from "@payroll/marketing/marketing";
import { answerAlarm } from "@payroll/marketing-worker-service";
import { hostGate } from "../src/gate";
import { gateTalksStep } from "../src/gate-talks-step";
import { freshDb, hand, host, CLIENT, START } from "./kit";
import { pointed }
  from "../../../tools/lib/points-testkit.mjs";

const ID = "6c0b5c58-0a1d-4c1e-8f3a-222222222222";
const AID = "7d0b5c58-0a1d-4c1e-8f3a-333333333333";
const LINE = "مرحباً بكم في مخبزنا";
const USE = { reason: "finished" as const, turns: 1, costMicros: 1,
  usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };

/** Every reader fails the piece; the ruler and the parties say their
 * words. `stop` names a seat call that dies once; `stands` is the ruler's
 * answer on the work. */
function session(said: string[], stop?: { at: string }, stands = false,
  shown: string[] = []) {
  return { run: async (r: any) => {
    const reader = /^Reader: (\S+)/.exec(r.system)?.[1];
    const seat = /^Seat: (\S+)/.exec(r.system)?.[1];
    if (seat !== undefined) {
      if (stop?.at === seat) {
        stop.at = "";
        throw new Error("the run stopped");
      }
      said.push(seat);
      if (seat === "creative-director") shown.push(r.first);
      const move = seat === "creative-director" ? "ruling" : "receipt";
      await r.dispatch("submit_words", pointed(move, {
        words: `${seat} has said it.`,
        ...(r.system.includes("Set confirmed") ? { confirmed: true } : {}),
        ...(seat === "creative-director" ? { stands } : {}) }));
      return USE;
    }
    const f = [{ line: 1, span: "مرحباً", problem: "stiff", fix: "f",
      risk: "none" }];
    await r.dispatch(reader === "compare" ? "submit_comparison"
      : "submit_reading", reader === "compare"
      ? { drift: false, points: [] } : reader === "back-translation"
        ? { verdict: "failed", words: "Stiff.", findings: f,
          english: ["Welcome"] }
        : { verdict: "failed", words: "Stiff.", findings: f });
    return USE;
  } };
}

async function world(s: unknown = session([]), now = hand()) {
  const h = await host(await freshDb(), { session: s as never, now });
  const post = { id: ID, client: CLIENT, platform: "x", kind: "text",
    builtFrom: [{ artifact: "client-brief", version: 1 }], media: [],
    words: LINE, dueAt: START, state: "ready", platformFields: {} };
  await h.ports.store.create(CLIENT, "post", post as never);
  const chat = await h.ports.store.create(CLIENT, "intake-chat", {
    client: CLIENT, order: "o-1", service: "organic-social",
    status: "open", scenario: null, turns: [{ from: "client",
      text: "Sound like a neighbour.", at: START }], benchmarks: [],
    brief: {}, floor: {}, briefVersion: 0, uploads: [], study: null,
    ready: false, startedAt: START } as never);
  if (!chat.ok) throw new Error(chat.message);
  await h.ports.store.create(CLIENT, "action", { ...marketingFixture(
    "action"), id: AID, client: CLIENT, carriesArabic: true, platform: "x",
  payload: { type: "post", ref: ID, hash: "a".repeat(64) } } as never);
  return h;
}

function run(h: Awaited<ReturnType<typeof world>>, s: unknown,
  line = `${LINE} دائماً`) {
  const g = hostGate({ session: s as never, model: "m",
    store: h.ports.store, now: () => new Date(h.time.ms()) });
  return marketingGateActions(h.ports.store, CLIENT, [AID], { ...g,
    ports: { ...g.ports, rewrite: async () => ({ lines: [line],
      words: "I made the greeting warmer." }) } }, START);
}

async function talks(h: Awaited<ReturnType<typeof world>>) {
  const l = await h.ports.store.list(CLIENT, "consult",
    (t) => t.channel === "reader-panel");
  if (!l.ok) throw new Error(l.message);
  return l.records.map((r) => r.record);
}

/** There are talks, and each one is confirmed. */
async function allConfirmed(h: Parameters<typeof talks>[0]) {
  const states = (await talks(h)).map((t) => t.state);
  expect(states.length).toBeGreaterThan(0);
  expect(states).toEqual(states.map(() => "confirmed"));
}

/** What the manager rules on beside the talk. */
function seesAll(shown: string[]) {
  expect(shown.length).toBeGreaterThan(0);
  for (const first of shown) {
    for (const part of ["No order is tied to this.",
      "Sound like a neighbour.", LINE, "The talk:"]) {
      expect(first).toContain(part);
    }
  }
}

describe("the host's gate when the panel never agrees", () => {
  it("has the manager above both rule, and both confirm", async () => {
    const h = await world();
    const said: string[] = [];
    const shown: string[] = [];
    expect((await run(h, session(said, undefined, false, shown))).ok)
      .toBe(false);
    seesAll(shown);
    const all = await talks(h);
    expect(all).toHaveLength(3);
    for (const t of all) {
      expect(t.state).toBe("confirmed");
      expect(t.turns.filter((x) => x.kind === "ruling").map((x) => x.by))
        .toEqual(["creative-director"]);
      expect(t.turns.filter((x) => x.kind === "confirm").map((x) => x.by)
        .sort()).toEqual([t.asker, t.to].sort());
    }
    expect(said.filter((s) => s === "creative-director")).toHaveLength(3);
    await h.close();
  });
  it("ends nothing at the rewrite count: the manager rules, and the "
    + "piece goes out when its wording passes (5dg)", async () => {
    const h = await world();
    expect((await run(h, session([]))).ok).toBe(false);
    await allConfirmed(h);
    expect((await talks(h)).some((t) => t.turns.some((x) =>
      x.kind === "ruling"))).toBe(true);
    const passing = { run: async (r: any) => {
      const reader = /^Reader: (\S+)/.exec(r.system)?.[1];
      if (/^Seat: /.test(r.system)) {
        await r.dispatch("submit_words", { words: "Read and agreed.",
          confirmed: true });
      } else if (reader === "compare") {
        await r.dispatch("submit_comparison", { drift: false, points: [] });
      } else {
        await r.dispatch("submit_reading", { verdict: "passed",
          words: "It reads well.", findings: [],
          ...(reader === "back-translation"
            ? { english: ["Welcome to our bakery"] } : {}) });
      }
      return USE;
    } };
    // the same wording stays refused; new wording goes out
    expect((await run(h, passing)).ok).toBe(false);
    const out = await run(h, passing, "أهلاً بالجيران");
    expect(out.ok, out.ok ? "" : out.message).toBe(true);
    await h.close();
  });
  it("takes a stopped talk up again with no second ruling", async () => {
    const clock = hand(), h = await world(undefined, clock);
    const said: string[] = [];
    const s = session(said, { at: "copywriter" });
    await run(h, s).catch(() => undefined);
    const cut = (await talks(h)).filter((t) => t.state !== "confirmed");
    expect(cut.length).toBeGreaterThan(0);
    // the call that broke is due again in ten minutes
    clock.add(11 * 60_000);
    await run(h, s);
    await allConfirmed(h);
    expect(said.filter((x) => x === "creative-director")).toHaveLength(3);
    await h.close();
  });
  it("is finished by the runner though the piece is never gated again",
    async () => {
      const said: string[] = [];
      const shown: string[] = [];
      const s = session(said, { at: "creative-director" }, true, shown);
      const clock = hand();
      const h = await world(s, clock);
      await run(h, s).catch(() => undefined);
      const hold = () => marketingTalkHold(h.ports.store, CLIENT);
      expect(await hold()).toContain("not delivered");
      clock.add(31 * 60_000);
      await gateTalksStep(h).run();
      await allConfirmed(h);
      seesAll(shown);
      expect(await hold()).toBeNull();
      await h.close();
    });
  it("holds the order and tells the account manager once where the "
    + "piece does not stand", async () => {
    const s = session([], { at: "creative-director" });
    const clock = hand();
    const h = await world(s, clock);
    await run(h, s).catch(() => undefined);
    for (let i = 0; i < 2; i++) {
      clock.add(31 * 60_000);
      await gateTalksStep(h).run();
    }
    await allConfirmed(h);
    // nothing rewrote the line, so the act is still owed
    expect(await marketingTalkHold(h.ports.store, CLIENT))
      .toContain("act on the ruling");
    const alarms = await h.ports.store.list(CLIENT, "alarm",
      (a) => a.kind === "talk-held");
    const all = alarms.ok
      ? alarms.records.map((r) => r.record.subject) : [];
    // the ruler is silent: the gate did not run, one row says so
    expect(all.filter((n) => n.startsWith("gate "))).toHaveLength(1);
    const subjects = all.filter((n) => !n.startsWith("gate "));
    expect(subjects).toHaveLength((await talks(h)).length);
    expect(new Set(subjects).size).toBe(subjects.length);
    // each row carries its talk's own name, and answering it is taken
    expect([...subjects].sort())
      .toEqual((await talks(h)).map((t) => `talk ${t.id}`).sort());
    const now = async () => new Date(clock()).toISOString();
    for (const name of subjects) {
      expect(await answerAlarm({ store: h.ports.store, now } as never,
        CLIENT, "talk-held", name, { kind: "action",
          words: "Ask again." }), name).toBe(true);
    }
    await h.close();
  });
  it("asks a silent writer itself at its slot, not the manager",
    async () => {
      const said: string[] = [];
      const clock = hand();
      const h = await world(session(said), clock);
      let t = marketingTalkOpen({ id: "talk-quiet", client: CLIENT, n: 1,
        channel: "reader-panel", opener: "arabic-editor", to: "copywriter",
        askerTask: "a1", consultTask: "c1", question: "Stiff?" }, START);
      // the writer was called and gave nothing
      t = marketingTalkCallEnded(marketingTalkUnheard(marketingTalkCalled(
        t, "copywriter", "yes", START), "copywriter", START), "copywriter",
      "silent");
      await h.ports.store.create(CLIENT, "consult", t);
      await gateTalksStep(h).run();
      expect(said).toEqual([]);
      clock.add(11 * 60_000);
      await gateTalksStep(h).run();
      expect(said).toEqual(["copywriter"]);
      expect((await talks(h))[0]!.state).toBe("answered");
      clock.add(31 * 60_000);
      await gateTalksStep(h).run();
      expect(said).toEqual(["copywriter", "arabic-editor"]);
      await allConfirmed(h);
      await h.close();
    });
  it("comes back to a writer that answered blank, by the live path",
    async () => {
      const said: string[] = [];
      const inner = session(said, undefined, true);
      let blank = true;
      const s = { run: async (r: any) => {
        if (blank && /^Seat: copywriter/.test(r.system)) {
          said.push("blank");
          await r.dispatch("submit_words",
            { words: " ", confirmed: false });
          return USE;
        }
        return inner.run(r);
      } };
      const clock = hand();
      const h = await world(s, clock);
      await run(h, s).catch(() => undefined);
      // no mark is written here: the gate's own run left the silence
      const due = (await talks(h)).filter((t) => marketingTalkWakeAt(t));
      expect(due.length).toBeGreaterThan(0);
      blank = false;
      said.length = 0;
      clock.add(5 * 60_000);
      await gateTalksStep(h).run();
      expect(said).toEqual([]);
      clock.add(6 * 60_000);
      await gateTalksStep(h).run();
      expect(said).toEqual(due.map(() => "copywriter"));
      await allConfirmed(h);
      await h.close();
    });
});
