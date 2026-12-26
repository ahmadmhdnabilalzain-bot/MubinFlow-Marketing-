// The probes of the floor guidelines and the team queue
// (org/talk-channels.json): blocked, confirmed, past the third round.
import { describe, expect, it } from "vitest";
import {
  marketingFloorGuidelines, marketingMemoryStore, marketingTalkHold,
  marketingTeamTalkId, marketingTeamTalkOpen, marketingTeamTalkRun,
} from "../../../src/marketing";
import { probeFaults } from "../../../../../tools/talk-probes/shape.mjs";
import {
  checkerOn, floorRoot, goodDraft, onceRefusing, rulerOn, studyOf,
  verdicts, writerOn,
} from "../floor-guide-kit";

const NOW = () => "2026-12-25T08:00:00Z";
const VAGUE = "vague: it names no number a gate can read";

async function guided(checker: ReturnType<typeof checkerOn>) {
  const root = floorRoot();
  const draft = JSON.stringify(goodDraft(studyOf(root).sites));
  return marketingFloorGuidelines({ root, now: NOW, ruler: rulerOn(),
    writer: writerOn(() => draft), checker });
}

async function floorGuide() {
  let checks = 0;
  const held = await guided(checkerOn((_, k) => (checks += 1) > 1
    ? new Error("relay down")
    : verdicts(k.prompt, { "general-speed": VAGUE })));
  const good = await guided(checkerOn(
    onceRefusing({ "general-speed": VAGUE })));
  const never = await guided(checkerOn((_, k) =>
    verdicts(k.prompt, { "general-speed": VAGUE })));
  return { block: [held.status === "held" ? held.why : ""],
    confirmed: good.talks?.[0], third: never.talks?.[0] };
}

const CLIENT = "cafe";
async function queued(settled: boolean | null) {
  const s = marketingMemoryStore();
  await marketingTeamTalkOpen(s, { client: CLIENT, key: "cafe/launch/J1",
    filed: NOW(), raiser: "operations-manager",
    decider: "account-manager", matter: "launch-stuck: it failed",
    words: "I try it again", fact: "the launch is tried", now: NOW() });
  const run = (yes: boolean) => marketingTeamTalkRun(s, CLIENT, {
    async decide() { return { words: "again", stands: true }; },
    // a "no" goes up; the ruling itself is accepted
    async confirm(t) {
      return { settled: yes || t.ruler !== undefined,
        words: "as I see it" };
    } },
  NOW());
  if (settled !== null) await run(settled);
  // never content: ruled, and then it says it has the ruling
  if (settled === false) await run(true);
  const t = await s.get(CLIENT, "consult",
    marketingTeamTalkId(CLIENT, "cafe/launch/J1", NOW()));
  return { s, talk: t.ok ? t.record : undefined };
}

async function teamQueue() {
  const open = await queued(null);
  return { block: [await marketingTalkHold(open.s, CLIENT) ?? ""],
    confirmed: (await queued(true)).talk,
    third: (await queued(false)).talk };
}

describe("the floor and queue channels, probed", () => {
  it("floor-guide", async () => {
    expect(probeFaults("floor-guide", await floorGuide())).toEqual([]);
  }, 30000);
  it("team-queue", async () => {
    expect(probeFaults("team-queue", await teamQueue())).toEqual([]);
  }, 30000);
});
