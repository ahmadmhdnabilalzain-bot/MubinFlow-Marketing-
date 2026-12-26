// Every app channel on org/talk-channels.json marked built is run for
// real here: it blocks, its opener confirms, and after three rounds it
// goes up and both sides confirm. A built row with no probe fails.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkAnswer, marketingTalkConfirm, marketingTalkOpen,
} from "@payroll/engine/marketing";
import { probeFaults } from "../../../../../tools/talk-probes/shape.mjs";
import { marketingTalkHold } from "../../../src/marketing";
import { CLIENT, DATE, RIG, m2aRig, runFor, storeDoc } from "./m2a-kit";
import { N_PROBES } from "./talk-n-probes";
import { Q_PROBES } from "./talk-q-probes";
import { answer, asked, call, close, done, talkOf, type Rig }
  from "./talk-kit";
import { SHARE_S } from "./talk-kit-s";
import { PROBES_C } from "./talk-probes-c";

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

/** The receiver asks back from the task that opened a signed-off
 * version; the maker then answers. */
const handed: Open = async (r) => {
  await storeDoc(r, "creative-direction", 1, "signed-off",
    { signOff: { by: "account-manager", date: DATE } });
  const h = await runFor(r, "copywriter", "start", "copy-deliverable");
  await call(h.host, "artifact_read", { artifact: "creative-direction" });
  const l = await r.ports.store.list(CLIENT, "consult", (c) =>
    c.channel === "hand-over" && c.asker === "copywriter");
  const id = l.ok ? l.records[0]!.record.id : "";
  await call(h.host, "talk_close",
    { talk: id, settled: false, words: "Which tone?" });
  return { id, h };
};

const PROBES: Record<string, () => Promise<object>> = {
  ...Q_PROBES,
  ...SHARE_S,
  ...PROBES_C,
  consult: probe(asked, "marketing-strategist"),
  escalation: probe(escalated, "creative-director"),
  "hand-over": probe(handed, "creative-director"),
  ...N_PROBES,
};

const LIST = JSON.parse(readFileSync(new URL(
  "../../../../../org/talk-channels.json", import.meta.url), "utf8")) as {
  channels: { id: string; road: string; built: boolean;
    about?: string; probe?: string; rounds?: number }[] };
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

const JOB = "C-0001-J001";
/** Where each "order" channel is shown to name its order: run here with
 * a job, in talk-probes-b.test.ts the same, or written by a maker that
 * is handed the order (intake, the site check). */
const ELSEWHERE = ["review-point", "override", "return",
  "intake-review", "intake-watch", "build-review"];
const HERE = ["consult", "escalation", "hand-over"];

describe("each app channel is about an order or about the client", () => {
  it("marks every one, and proves every order channel", () => {
    expect(APP.filter((c) => !["order", "client"].includes(c.about!))
      .map((c) => c.id)).toEqual([]);
    expect(APP.filter((c) => c.about === "order").map((c) => c.id).sort())
      .toEqual([...HERE, ...ELSEWHERE].sort());
  });
  it.each(HERE)("%s names the order of the work", async (id) => {
    RIG.job = JOB;
    try {
      const run = await PROBES[id]!() as Record<"confirmed" | "third",
        { jobNumber?: string }>;
      expect([run.confirmed.jobNumber, run.third.jobNumber])
        .toEqual([JOB, JOB]);
    } finally {
      delete RIG.job;
    }
  }, 30000);
  it.each(APP.filter((c) => c.about === "client").map((c) => c.id))(
    "%s with no order holds no order's delivery", async (id) => {
      const r = await m2aRig();
      const talk = marketingTalkOpen({ id: "t-1", client: CLIENT,
        // the alarm's talk is kept as an escalation
        channel: (id === "alarm-up" ? "escalation" : id) as never,
        opener: "copywriter",
        to: "creative-director", question: "Which one?" },
      "2026-12-01T00:00:00Z");
      const made = await r.ports.store.create(CLIENT, "consult", talk);
      expect(made.ok ? "" : made.message).toBe("");
      const held = (job: string) =>
        marketingTalkHold(r.ports.store, CLIENT, job);
      for (const job of [JOB, "C-0001-J002"]) {
        expect(await held(job)).toBeNull();
      }
      // it is still open: asked of the whole client, it is named
      expect(await marketingTalkHold(r.ports.store, CLIENT))
        .toContain("t-1");
      const a = marketingTalkAnswer(talk, "creative-director", "This.",
        "2026-12-01T00:00:00Z");
      if (!a.ok) throw new Error(a.why);
      const c = marketingTalkConfirm(a.talk, "copywriter", "Taken.",
        "2026-12-01T00:00:00Z");
      if (!c.ok) throw new Error(c.why);
      await r.ports.store.replace(CLIENT, "consult", c.talk, 1);
      expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
    });
});
