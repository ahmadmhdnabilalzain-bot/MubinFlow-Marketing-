// The probes of the ad reading and the intake watch: each runs its
// channel blocked, confirmed and past the third round.
import { pointsFor }
  from "../../../../../tools/lib/points-testkit.mjs";
import {
  marketingIntakeChat, marketingTalkHold,
} from "../../../src/marketing";
import { preflightMaker }
  from "../../../../worker-service/src/ads-preflight";
import { yesSigner }
  from "../../../../worker-service/tests/ads-sign-kit";
import { adsPreviewOver }
  from "../../../../worker-service/src/ads-preview";
import { ADS_TALKS } from "../../../../worker-service/src/ads-talk";
import { C as ADS_CLIENT, ORDER, rig as adsRig, START }
  from "../../../../worker-service/tests/ads-kit";
import { scriptedWith, verdicts, YES } from "./intake-chat-kit";
import { CLIENT, m2aRig } from "./m2a-kit";
import { answer, close, talkOf } from "./talk-kit";

const PLAN = { id: `${ORDER}-plan1`, monthlyAed: 3001, totalAed: 3000,
  startDate: "2026-12-02", platforms: [{ platform: "meta" as const,
    adAccountId: "meta-1", dailyAed: 50, days: 30, totalAed: 1500 }] };
const BEST = "The best bread, guaranteed.", PLAIN = "Fresh bread daily.";

/** The preview door of the ads with a reader that stops "best". */
function adDoor(versions: string[], down = () => false) {
  const a = adsRig();
  let n = 0, read = 0;
  const preview = adsPreviewOver(a.e as never, preflightMaker(a.e as never,
    async (_c, _o, _p, change) => [{ id: "cr-meta", platform: "meta",
      text: { en: versions[Math.min(change ? ++n : n,
        versions.length - 1)]!, ar: "" } }],
    async (q) => ({ verdict: down() && n > 0 ? "failed"
      // both accept a ruling they are shown; the history says "best"
      : q.question.startsWith("The manager has ruled") ? "clear"
        : q.material.includes("best") ? "stop" : "clear",
    why: `read ${read += 1}`, costMicros: 0,
      points: pointsFor(q.question.startsWith("The manager has ruled")
        ? "answer" : "decision") }), yesSigner,
    async () => undefined, () => START), () => START);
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
      return { ok, lost: false, reason: ok ? "" : "it asks again",
        words: "I have read it and this is my finding." };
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

export const Q_PROBES = {
  "ad-reading": adProbe,
  "intake-watch": watchProbe,
};
