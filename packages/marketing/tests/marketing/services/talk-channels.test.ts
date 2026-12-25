// Every app channel on org/talk-channels.json marked built is run for
// real here: it blocks, its opener confirms, and after three rounds it
// goes up and both sides confirm. A built row with no probe fails.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { probeFaults } from "../../../../../tools/talk-probes/shape.mjs";
import { marketingTalkHold } from "../../../src/marketing";
import { CLIENT, m2aRig, runFor } from "./m2a-kit";
import { answer, asked, call, close, done, talkOf, type Rig }
  from "./talk-kit";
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

const PROBES: Record<string, () => Promise<object>> = {
  ...PROBES_C,
  consult: probe(asked, "marketing-strategist"),
  escalation: probe(escalated, "creative-director"),
};

const LIST = JSON.parse(readFileSync(new URL(
  "../../../../../org/talk-channels.json", import.meta.url), "utf8")) as {
  channels: { id: string; road: string; built: boolean }[] };
const BUILT = LIST.channels.filter((c) => c.road === "app" && c.built);

describe("each built app channel, run for real", () => {
  it.each(BUILT.map((c) => c.id))("%s", async (id) => {
    expect(PROBES[id], `${id}: built with no probe`).toBeDefined();
    expect(probeFaults(id, await PROBES[id]!())).toEqual([]);
  }, 30000);
});
