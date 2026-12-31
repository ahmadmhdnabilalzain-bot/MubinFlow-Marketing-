// A team talk whose seat cannot be asked: a held call is no try, and a
// refused key files the team's row at once, closed by the answer.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingTeamTalkId, marketingTeamTalkOpen,
  type MarketingTeamSeats,
} from "../../../src/marketing";
import { marketingTeamTalkRun }
  from "./pointed-host";
import { accountFault } from "../../../../../tools/lib/seat-silence.mjs";

const CLIENT = "cafe", KEY = "cafe/launch/J1";
const AT = "2026-12-20T09:00:00Z";
const ID = marketingTeamTalkId(CLIENT, KEY, AT);

async function opened() {
  const s = marketingMemoryStore();
  await marketingTeamTalkOpen(s, { client: CLIENT, key: KEY, filed: AT,
    raiser: "operations-manager", decider: "account-manager",
    matter: "launch-stuck: it failed", words: "I try it again",
    fact: "the launch is tried", now: AT });
  return s;
}
type Store = Awaited<ReturnType<typeof opened>>;

const failing = (fault: Error): MarketingTeamSeats => ({
  decide: async () => { throw fault; },
  confirm: async () => { throw fault; } });
const fine: MarketingTeamSeats = {
  decide: async (t) => ({ words: "again", fact: "done",
    ...t.ruler ? { stands: true } : {} }),
  confirm: async () => ({ settled: true, words: "as I see it" }) };

const run = async (s: Store, of: MarketingTeamSeats, n = 1, at = AT) => {
  for (let i = 0; i < n; i++) await marketingTeamTalkRun(s, CLIENT, of, at);
};
const turns = async (s: Store) => {
  const r = await s.get(CLIENT, "consult", ID);
  if (!r.ok) throw new Error(r.message);
  return r.record.turns!.length;
};
const open = async (s: Store) => {
  const l = await s.list(CLIENT, "alarm", () => true);
  return l.ok ? l.records.map((x) => x.record)
    .filter((a) => a.closedAt === undefined) : [];
};

describe("a team talk's seat that cannot be asked", () => {
  it("counts no try for a held call, and files nothing", async () => {
    const s = await opened();
    const had = await turns(s);
    await run(s, failing(Object.assign(new Error("held"),
      { held: true })), 4);
    expect(await turns(s)).toBe(had);
    expect(await open(s)).toHaveLength(0);
  });
  it("files one row at once for a refused key, and closes it by the answer",
    async () => {
      const s = await opened();
      const had = await turns(s);
      await run(s, failing(accountFault("refused")), 2);
      expect(await turns(s)).toBe(had);
      expect(await open(s)).toHaveLength(1);
      // the failed call's seat is due again 10 minutes on
      await run(s, fine, 1,
        new Date(Date.parse(AT) + 10 * 60_000).toISOString());
      expect(await open(s)).toHaveLength(0);
    });
});
