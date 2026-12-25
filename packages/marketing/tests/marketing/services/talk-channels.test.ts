// Every app channel on org/talk-channels.json marked built is run for
// real here: it blocks, its opener confirms, and after three rounds it
// goes up and both sides confirm. A built row with no probe fails.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { probeFaults } from "../../../../../tools/talk-probes/shape.mjs";
import { marketingTalkHold } from "../../../src/marketing";
import { CLIENT, m2aRig, runFor } from "./m2a-kit";
import { answer, asked, call, close, done, talkOf, type Rig }
  from "./talk-kit";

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
  for (let n = 1; n <= 3; n += 1) {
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

const PROBES: Record<string, ReturnType<typeof probe>> = {
  consult: probe(asked, "marketing-strategist"),
  escalation: probe(escalated, "creative-director"),
};

const LIST = JSON.parse(readFileSync(new URL(
  "../../../../../org/talk-channels.json", import.meta.url), "utf8")) as {
  channels: { id: string; road: string; built: boolean;
    probe?: string }[] };
const APP = LIST.channels.filter((c) => c.road === "app" && c.built);
// a channel whose functions this package cannot import names the suite
// that runs it
const BUILT = APP.filter((c) => c.probe === undefined);

describe("each built app channel, run for real", () => {
  it.each(BUILT.map((c) => c.id))("%s", async (id) => {
    expect(PROBES[id], `${id}: built with no probe`).toBeDefined();
    expect(probeFaults(id, await PROBES[id]!())).toEqual([]);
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
