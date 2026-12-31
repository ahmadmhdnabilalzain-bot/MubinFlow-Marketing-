// The way out of a held talk: the account manager answers its alarm in
// words. Nothing else releases it, and no time does.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore, marketingTalkHold,
  marketingTeamTalkId, marketingTeamTalkOpen,
  type MarketingTeamSeats,
} from "../../../src/marketing";
import { marketingTeamTalkRun, dueTimes }
  from "./pointed-host";

const CLIENT = "cafe", KEY = "cafe/launch/J1";
const NOW = () => "2026-12-20T09:00:00Z";
const ID = marketingTeamTalkId(CLIENT, KEY, NOW());
let tick = dueTimes(NOW());
const RAISER = "operations-manager", DECIDER = "account-manager";
const ABOVE = "managing-director";
const WORDS = "The agent is back on; ask it again.";

async function opened() {
  const s = marketingMemoryStore();
  await marketingTeamTalkOpen(s, { client: CLIENT, key: KEY, filed: NOW(),
    raiser: RAISER, decider: DECIDER, matter: "launch-stuck: it failed",
    words: "I try it again", fact: "the launch is tried", now: NOW() });
  return s;
}
type Store = Awaited<ReturnType<typeof opened>>;

function seats(how: { silent?: string; no?: boolean } = {}) {
  const asked: string[] = [];
  const of: MarketingTeamSeats = {
    async decide(t, seat) {
      asked.push(seat);
      return seat === how.silent ? null : { words: "again",
        fact: "done", ...t.ruler ? { stands: true } : {} };
    },
    async confirm(_t, seat) {
      asked.push(seat);
      return seat === how.silent ? null
        : { settled: !how.no, words: `as I see it, point ${asked.length}` };
    } };
  return { of, asked };
}
const run = async (s: Store, of: MarketingTeamSeats, n = 1,
  when: (s: Store) => string = (x) => tick(x)) => {
  for (let i = 0; i < n; i++) {
    await marketingTeamTalkRun(s, CLIENT, of, when(s));
  }
};
const talk = async (s: Store) => {
  const r = await s.get(CLIENT, "consult", ID);
  if (!r.ok) throw new Error(r.message);
  return r.record;
};
const alarms = async (s: Store) => {
  const l = await s.list(CLIENT, "alarm", () => true);
  return l.ok ? l.records.map((x) => x.record) : [];
};
const answer = async (s: Store, subject: string) => {
  const got = await marketingAnswerAlarm(s, CLIENT, "talk-held", subject,
    NOW(), "account-manager", { kind: "action", words: WORDS });
  // released: the seats' times are counted anew
  if (got.ok) tick = dueTimes("2026-12-24T09:00:00Z");
  return got;
};

async function held() {
  const s = await opened();
  await run(s, seats({ silent: RAISER }).of, 3);
  return { s, first: (await alarms(s))[0]!.subject };
}

describe("answering the talk-held alarm", () => {
  it("files the words once and asks the seats afresh", async () => {
    const { s, first } = await held();
    expect((await answer(s, first)).ok).toBe(true);
    expect((await answer(s, first)).ok).toBe(false);
    const said = (await talk(s)).turns.filter((x) => x.text === WORDS);
    expect(said.map((x) => [x.by, x.kind])).toEqual([[DECIDER, "ask"]]);
    const x = seats();
    await run(s, x.of);
    expect(x.asked).toContain(RAISER);
    expect((await talk(s)).state).toBe("confirmed");
    expect(await marketingTalkHold(s, CLIENT)).toBeNull();
  });
  it("holds again within the same limits, with one new alarm",
    async () => {
      const { s, first } = await held();
      await answer(s, first);
      const x = seats({ silent: RAISER });
      await run(s, x.of, 10);
      expect(x.asked.filter((a) => a === RAISER)).toHaveLength(3);
      const l = await alarms(s);
      expect(l).toHaveLength(2);
      expect(new Set(l.map((a) => a.subject)).size).toBe(2);
    });
  it("held again, opens at once with its first date", async () => {
    const { s, first } = await held();
    const was = (await alarms(s))[0]!;
    await answer(s, first);
    const x = seats({ silent: RAISER });
    for (let i = 0; i < 4; i += 1) {
      await marketingTeamTalkRun(s, CLIENT, x.of, tick(s));
    }
    const [old, now] = await alarms(s);
    // the answer stays on its own row; the new hold is told
    expect(old!.answer?.words).toBe(WORDS);
    expect([now!.answer, now!.closedAt]).toEqual([undefined, undefined]);
    expect([now!.raisedAt, now!.answerBy])
      .toEqual([was.raisedAt, was.answerBy]);
  });
  it("gives the manager its rulings afresh after three", async () => {
    const s = await opened();
    await run(s, seats({ no: true }).of, 5, NOW);
    await answer(s, (await alarms(s))[0]!.subject);
    const x = seats({ no: true });
    await run(s, x.of, 10, NOW);
    expect(x.asked.filter((a) => a === ABOVE)).toHaveLength(3);
    expect(await alarms(s)).toHaveLength(2);
  });
  it("releases nothing when the alarm closes without words", async () => {
    const { s, first } = await held();
    const got = await s.get(CLIENT, "alarm", `talk-held/${first}`);
    if (!got.ok) throw new Error(got.message);
    await s.replace(CLIENT, "alarm",
      { ...got.record, closedAt: NOW() }, got.version);
    expect((await answer(s, first)).ok).toBe(false);
    const x = seats();
    await run(s, x.of, 3);
    expect(x.asked).toEqual([]);
    // still silent: the same row stands open again for words
    expect((await alarms(s)).map((a) => [a.subject, a.closedAt]))
      .toEqual([[first, undefined]]);
  });
});
