// Every app channel on org/talk-channels.json marked built is run for
// real here: it blocks, its opener confirms, and after three rounds it
// goes up and both sides confirm. A built row with no probe fails.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { probeFaults } from "../../../../../tools/talk-probes/shape.mjs";
import {
  marketingIntakeChat, marketingTalkHold,
} from "../../../src/marketing";
import { preflightMaker }
  from "../../../../worker-service/src/ads-preflight";
import { adsPreviewOver }
  from "../../../../worker-service/src/ads-preview";
import { ADS_TALKS } from "../../../../worker-service/src/ads-talk";
import { C as ADS_CLIENT, ORDER, rig as adsRig, START }
  from "../../../../worker-service/tests/ads-kit";
import { scriptedWith, verdicts, YES } from "./intake-chat-kit";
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

const PLAN = { id: `${ORDER}-plan1`, monthlyAed: 3001, totalAed: 3000,
  startDate: "2026-12-02", platforms: [{ platform: "meta" as const,
    adAccountId: "meta-1", dailyAed: 50, days: 30, totalAed: 1500 }] };
const BEST = "The best bread, guaranteed.", PLAIN = "Fresh bread daily.";

/** The preview door of the ads with a reader that stops "best". */
function adDoor(versions: string[], down = () => false) {
  const a = adsRig();
  let n = 0;
  const preview = adsPreviewOver(a.e as never, preflightMaker(a.e as never,
    async (_c, _o, _p, change) => [{ id: "cr-meta", platform: "meta",
      text: { en: versions[Math.min(change ? ++n : n,
        versions.length - 1)]!, ar: "" } }],
    async (q) => ({ verdict: down() && n > 0 ? "failed"
      : q.material.includes("best") ? "stop" : "clear", why: "read",
    costMicros: 0 }), () => START), () => START);
  const talk = async () => (await a.records.get<{ talks: unknown[] }>(
    ADS_TALKS, `${ADS_CLIENT}/${ORDER}/${PLAN.id}`))!.talks[0];
  return { show: () => preview.show(ADS_CLIENT, ORDER, PLAN), talk };
}

const adProbe = async () => {
  const held = adDoor([BEST, PLAIN], () => true);
  const block = [await held.show().then(() => "", (e: Error) => e.message)];
  const good = adDoor([BEST, PLAIN]);
  await good.show();
  const never = adDoor([BEST]);
  await never.show();
  return { block, confirmed: await good.talk(), third: await never.talk() };
};

/** A live chat whose watch answers in turn from `seq`. */
async function chatOf(seq: boolean[]) {
  const r = await m2aRig();
  let n = 0;
  const chat = marketingIntakeChat({ ports: r.ports, reviewer:
    verdicts(YES).reviewer, agent: scriptedWith(false, () => ({
    say: "Where are you based?" })).agent, watch: { notify: async () => {},
    read: async () => {
      const ok = seq[Math.min(n++, seq.length - 1)]!;
      return { ok, lost: false, reason: ok ? "" : "it asks again" };
    } } });
  await chat.start({ client: CLIENT, order: "o1", service: "website" });
  await chat.reply(CLIENT, "We fit kitchens.");
  return r;
}

const watchProbe = async () => {
  const id = "watch-o1-1";
  const good = await chatOf([true, false, true]);
  const safe = await chatOf([true, false]);
  const block = [await marketingTalkHold(safe.ports.store, CLIENT) ?? ""];
  await answer(safe, id, "managing-director", "Ask it once, plainly.");
  await close(safe, id, "account-manager", true);
  await close(safe, id, "client-onboarding", true);
  return { block, confirmed: await talkOf(good, id),
    third: await talkOf(safe, id) };
};

const PROBES: Record<string, () => Promise<unknown>> = {
  "ad-reading": adProbe,
  "intake-watch": watchProbe,
  consult: probe(asked, "marketing-strategist"),
  escalation: probe(escalated, "creative-director"),
};

const LIST = JSON.parse(readFileSync(new URL(
  "../../../../../org/talk-channels.json", import.meta.url), "utf8")) as {
  channels: { id: string; road: string; built: boolean;
    rounds?: number }[] };
const BUILT = LIST.channels.filter((c) => c.road === "app" && c.built);

describe("each built app channel, run for real", () => {
  it.each(BUILT.map((c) => [c.id, c.rounds] as const))("%s",
    async (id, rounds) => {
      expect(PROBES[id], `${id}: built with no probe`).toBeDefined();
      expect(probeFaults(id, await PROBES[id]!(), rounds)).toEqual([]);
    }, 30000);
});
