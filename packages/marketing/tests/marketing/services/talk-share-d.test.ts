// Share D of the talk rule: the team queue. A talk ends only on the
// raiser's own confirmation; until then the order is not delivered.
import { describe, expect, it } from "vitest";
import type { MarketingTalk } from "@payroll/engine/marketing";
import {
  marketingMemoryStore, marketingTalkHold,
  marketingTeamTalkId, marketingTeamTalkOpen,
  type MarketingTeamSeats,
} from "../../../src/marketing";
import { marketingTeamTalkRun, dueTimes }
  from "./pointed-host";

const NOW = () => "2026-12-25T08:00:00Z";
const kinds = (t: MarketingTalk) => t.turns!.map((x) => `${x.by}:${x.kind}`);

const CLIENT = "cafe";
const open = (store: ReturnType<typeof marketingMemoryStore>) =>
  marketingTeamTalkOpen(store, { client: CLIENT, key: "cafe/launch/J1",
    filed: NOW(), raiser: "operations-manager",
    decider: "account-manager", matter: "launch-stuck: it failed",
    words: "the record shows it", fact: "the launch is tried again",
    now: NOW() });
const ID = marketingTeamTalkId(CLIENT, "cafe/launch/J1", NOW());
const talk = async (s: ReturnType<typeof marketingMemoryStore>) => {
  const t = await s.get(CLIENT, "consult", ID);
  if (!t.ok) throw new Error(t.message);
  return t.record;
};
/** Seats that say `settled`, and note who was asked for what. */
const seats = (settled: boolean | null, asked: string[] = []):
  MarketingTeamSeats => ({
  async decide(_t, seat) {
    asked.push(`decide:${seat}`);
    return { words: "again", stands: true };
  },
  async confirm(_t, seat) {
    asked.push(`confirm:${seat}`);
    return settled === null ? null : { settled, words: "as I see it" };
  } });
const tick = dueTimes(NOW());
const run = (s: ReturnType<typeof marketingMemoryStore>,
  t: MarketingTeamSeats) => marketingTeamTalkRun(s, CLIENT, t, tick(s));

describe("team-queue: the raiser confirms the decision", () => {
  it("holds delivery until the raiser's own confirmation", async () => {
    const s = marketingMemoryStore();
    expect(await open(s)).toBe(true);
    expect(await marketingTalkHold(s, CLIENT)).toContain(ID);
    const asked: string[] = [];
    await run(s, seats(true, asked));
    expect(asked).toEqual(["confirm:operations-manager"]);
    expect(kinds(await talk(s))).toEqual(["account-manager:event",
      "account-manager:answer", "account-manager:event",
      "operations-manager:confirm"]);
    expect(await marketingTalkHold(s, CLIENT)).toBeNull();
  });
  it("asks the decider again, and takes the third round up", async () => {
    const s = marketingMemoryStore();
    await open(s);
    const asked: string[] = [];
    let ruled = false;
    await run(s, { ...seats(false, asked),
      // no word on the ruling yet
      async confirm(t) {
        return t.ruler ? null : { settled: false, words: "as I see it" };
      },
      async decide(t, seat) {
        asked.push(`decide:${seat}`);
        ruled ||= t.ruler !== undefined;
        return { words: "again", stands: true };
      } });
    let t = await talk(s);
    expect(ruled).toBe(true);
    expect(t.ruler).toBe("managing-director");
    // ruled: the matter is not reopened, and silence confirms nothing
    expect(t.state).toBe("answered");
    // the silent side is woken at the first look; the other's word is
    // taken at the next
    await run(s, seats(true));
    await run(s, seats(true));
    t = await talk(s);
    expect(t.state).toBe("confirmed");
    expect(kinds(t).filter((k) => !k.endsWith(":event")).slice(-3))
      .toEqual(["managing-director:ruling",
      "operations-manager:confirm", "account-manager:confirm"]);
    expect(asked.filter((a) => a === "decide:account-manager"))
      .toHaveLength(2);
  });
  it("is taken up again when the seat gave nothing", async () => {
    const s = marketingMemoryStore();
    await open(s);
    await run(s, seats(null));
    expect((await talk(s)).state).toBe("answered");
    expect(await marketingTalkHold(s, CLIENT)).toContain(ID);
    await run(s, seats(true));
    expect((await talk(s)).state).toBe("confirmed");
  });
  it("opens one talk for one filing, whatever the turn", async () => {
    const s = marketingMemoryStore();
    await open(s);
    await run(s, seats(true));
    await open(s);
    expect((await talk(s)).state).toBe("confirmed");
  });
});

