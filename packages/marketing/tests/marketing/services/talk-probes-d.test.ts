// The probes of the team queue
// (org/talk-channels.json): blocked, confirmed, past the third round.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingTalkHold,
  marketingTeamTalkId, marketingTeamTalkOpen,
} from "../../../src/marketing";
import { marketingTeamTalkRun }
  from "./pointed-host";
import { probeFaults } from "../../../../../tools/talk-probes/shape.mjs";

const NOW = () => "2026-12-25T08:00:00Z";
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

describe("the queue channel, probed", () => {
  it("team-queue", async () => {
    expect(probeFaults("team-queue", await teamQueue())).toEqual([]);
  }, 30000);
});
