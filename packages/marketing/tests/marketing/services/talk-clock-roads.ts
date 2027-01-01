// The gate road and the app's wake road, each by its own real functions,
// with stand-in seats over the in-memory store. The road's whole state is
// in the store, so every pass is a restart.
import {
  marketingTalkForced, marketingTalkOpen, type MarketingTalk,
} from "@payroll/engine/marketing";
import {
  marketingGateTalksTakeUp,
} from "../../../src/marketing/services/talks-gate-take-up";
import { marketingWakeClient } from "../../../src/marketing/services/talks-ask";
import { marketingMemoryStore } from "../../../src/marketing/memory/store";
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import { ASKING, askingTask, CLIENT, m2aRig, PERIOD, scriptOf }
  from "./m2a-kit";
import {
  marketingTaskId,
} from "../../../src/marketing/services/orchestrator-todo";
import {
  iso, mortal, talkScript, type Road, type World,
} from "../../../../../tools/lib/talk-clock-kit.mjs";

// a pair whose ruler has a seat above it, so a mute ruler can be handed up
export const ASKER = "copywriter", MAKER = "graphic-designer";

const opened = (channel: MarketingTalk["channel"], more = {}) =>
  marketingTalkForced(marketingTalkOpen({ id: "talk-1", client: CLIENT,
    n: 1, channel, opener: ASKER, to: MAKER,
    question: "The light is cold.", ...more }, iso(0)));

const read = async (store: { get: Function }) => {
  const got = await store.get(CLIENT, "consult", "talk-1");
  if (!got.ok) throw new Error(got.message);
  return got.record as MarketingTalk;
};

export async function gateRoad(w: World, start?: MarketingTalk) {
  const real = marketingMemoryStore();
  const made = await real.create(CLIENT, "consult",
    start ?? opened("reader-panel"));
  if (!made.ok) throw new Error(made.message);
  const role = (who: string) => (who === ASKER ? "asker" : "maker");
  const seats = pointedSeats({ seen: () => ({ brief: "b", client: "c",
    work: "w" }),
  rule: async () => ({ words: w.call("ruler").words, stands: true }),
  have: async (who: string) => {
    const r = w.call(role(who));
    return { confirmed: r.yes, words: r.words };
  },
  word: async (who: string) => {
    const r = w.call(role(who));
    return { confirmed: r.yes, words: r.words };
  } });
  const errors: string[] = [];
  const road: Road = { talk: () => read(real), tick: async (min) => {
    const store = mortal(real, w);
    await marketingGateTalksTakeUp(store as never, CLIENT, seats as never,
      iso(min)).catch((e: unknown) => { errors.push(String(e)); });
  } };
  return { ...road, errors, store: real };
}

/** The wake as the host's timer runs it: the product's own asker places a
 * task, runs it, and the seat's tool files its words. */
export async function appRoad(w: World, start?: MarketingTalk) {
  const r = await m2aRig({ script: talkScript(w, { client: CLIENT,
    talk: "talk-1", asker: ASKER, maker: start?.to ?? MAKER }, scriptOf) });
  r.host.test.clock.set(iso(0));
  await askingTask(r.ports.store, ASKING, ASKER);
  const maker = marketingTaskId(CLIENT, { kind: "start",
    artifact: "consult" as never, version: 1, period: PERIOD,
    by: MAKER as never, key: "talk-1" });
  const made = await r.ports.store.create(CLIENT, "consult", start
    ?? opened("consult", { askerTask: ASKING, consultTask: maker }));
  if (!made.ok) throw new Error(made.message);
  const errors: string[] = [];
  const road: Road = { talk: () => read(r.ports.store),
    tick: async (min) => {
      // one clock for the wake and for the tools that file the words
      r.host.test.clock.set(iso(min));
      const env = { options: {}, owner: "wake",
        ports: { ...r.ports, store: mortal(r.ports.store, w) },
        deps: { run: r.host.capabilities.run, tools: r.tools,
          meter: r.meter } };
      try {
        const got = await marketingWakeClient(env as never, CLIENT);
        errors.push(...(got?.failed ?? []).map((f) => f.why));
      } catch (e) {
        errors.push(String(e));
      }
    } };
  return { ...road, errors, rig: r };
}

export const ROADS = { gate: gateRoad, app: appRoad };
