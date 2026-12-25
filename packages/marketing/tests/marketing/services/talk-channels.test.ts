// Every app channel on org/talk-channels.json marked built is run for
// real here: it blocks, its opener confirms, and after three rounds it
// goes up and both sides confirm. A built row with no probe fails.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { probeFaults } from "../../../../../tools/talk-probes/shape.mjs";
import {
  marketingHandOverOpen, marketingReadView, marketingTalkHold,
} from "../../../src/marketing";
import {
  CLIENT, DATE, PERIOD, m2aRig, runFor, storeDoc,
} from "./m2a-kit";
import { N_PROBES } from "./talk-n-probes";
import { Q_PROBES } from "./talk-q-probes";
import { answer, asked, call, close, done, talkOf, type Rig }
  from "./talk-kit";
import { SHARE_S } from "./talk-kit-s";

type Run = Awaited<ReturnType<typeof runFor>>;
type Open = (r: Rig) => Promise<{ id: string; h: Run }>;

/** A talk `copywriter` opens with `to`, run through its three ways. */
const probe = (open: Open, to: string) => async () => {
  const r = await m2aRig();
  const { id, h } = await open(r);
  await answer(r, id, to, "Warm.");
  // both gates: the opener's task, and delivery
  expect((await done(h)).ok).toBe(false);
  const block = [await marketingTalkHold(r.ports.store, CLIENT) ?? ""];
  await close(r, id, "copywriter", true);
  const s = await m2aRig();
  const two = (await open(s)).id;
  // until it goes up: an opening that asks back is already a round
  for (let n = 1; n <= 3 && !(await talkOf(s, two)).ruler; n += 1) {
    await answer(s, two, to, `Answer ${n}.`);
    await close(s, two, "copywriter", false, `Not yet ${n}.`);
  }
  await answer(s, two, (await talkOf(s, two)).ruler!, "Warm, final.");
  await close(s, two, "copywriter", true);
  await close(s, two, to, true);
  return { block, confirmed: await talkOf(r, id),
    third: await talkOf(s, two) };
};

const escalated: Open = async (r) => {
  const h = await runFor(r, "copywriter", "start", "copy-deliverable");
  const e = await call(h.host, "escalate", { to: "creative-director",
    reason: "conflict", summary: "Two directions disagree.",
    urgent: false });
  return { id: e.output.talk as string, h };
};

/** The receiver of a signed-off version asks back from the task that
 * reads it; the maker then answers. */
const handed: Open = async (r) => {
  await storeDoc(r, "creative-direction", 1, "signed-off",
    { signOff: { by: "account-manager", date: DATE } });
  const v = await marketingReadView(r.ports, r.ports.store, CLIENT,
    PERIOD);
  if (!v.ok) throw new Error(v.message);
  await marketingHandOverOpen(r.ports.store, v.view,
    "2026-12-06T09:00:00.000Z");
  const l = await r.ports.store.list(CLIENT, "consult", (c) =>
    c.channel === "hand-over" && c.asker === "copywriter"
    && c.ref?.artifact === "creative-direction");
  const id = l.ok ? l.records[0]!.record.id : "";
  const h = await runFor(r, "copywriter", "start", "copy-deliverable");
  await call(h.host, "talk_close",
    { talk: id, settled: false, words: "Which tone?" });
  return { id, h };
};

const PROBES: Record<string, () => Promise<object>> = {
  ...Q_PROBES,
  ...SHARE_S,
  consult: probe(asked, "marketing-strategist"),
  escalation: probe(escalated, "creative-director"),
  "hand-over": probe(handed, "creative-director"),
  ...N_PROBES,
};

const LIST = JSON.parse(readFileSync(new URL(
  "../../../../../org/talk-channels.json", import.meta.url), "utf8")) as {
  channels: { id: string; road: string; built: boolean;
    probe?: string; rounds?: number }[] };
const APP = LIST.channels.filter((c) => c.road === "app" && c.built);
// a channel whose functions this package cannot import names the suite
// that runs it
const BUILT = APP.filter((c) => c.probe === undefined);

describe("each built app channel, run for real", () => {
  it.each(BUILT.map((c) => [c.id, c.rounds] as const))("%s",
    async (id, rounds) => {
      expect(PROBES[id], `${id}: built with no probe`).toBeDefined();
      expect(probeFaults(id, await PROBES[id]!(), rounds)).toEqual([]);
    }, 30000);
});

describe("a channel probed by another suite", () => {
  it.each(APP.filter((c) => c.probe !== undefined))("$id", (c) => {
    const file = new URL(`../../../../../${c.probe}`, import.meta.url);
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file, "utf8"))
      .toContain(`probeFaults("${c.id}"`);
  });
});
