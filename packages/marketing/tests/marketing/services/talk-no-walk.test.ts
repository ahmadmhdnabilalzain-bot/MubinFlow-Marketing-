// A side says no to a ruling: the move is the manager's. Walked as the
// worker walks it, an hour at a time: the orchestrator where a consult
// step is open, the wake clock every pass. The seats are scripted.
import { describe, expect, it } from "vitest";
import {
  marketingConsultSteps, marketingTalkHold,
} from "../../../src/marketing";
import { askAsClient, CLIENT, m2aRig, PERIOD } from "./m2a-kit";

const MD = "managing-director";
const ASKER = "client-onboarding";
const HOURS = 8 * 24;
type Mode = "answers" | "silent" | "always-no";

const run = (tool: string, input: object) =>
  ({ tool, input: { client: CLIENT, ...input } });

/** The asker refuses four times: three send the talk up, the fourth
 * refuses the ruling. */
async function rig(mode: Mode) {
  const made = { asks: 0, noes: 0, rulings: 0, opened: false };
  const refuse = (talk: string | undefined) => run("talk_close",
    { talk, settled: false, words: `No, ${++made.noes}.` });
  const agree = (talk: string | undefined) => run("talk_close",
    { talk, settled: true, words: "Kept." });
  const r = await m2aRig({ script: (t) => {
    const calls = (...c: object[]) => ({ calls: c }) as never;
    if (t.agent === MD && t.artifact === "consult") {
      made.asks += 1;
      if (mode === "silent" && made.rulings > 0) return calls();
      return calls(run("consult_answer", { consult: t.key,
        answer: `Ruling ${++made.rulings}.`, stands: true }));
    }
    if (t.todo.startsWith("You asked")) {
      return calls(refuse(/[Tt]alk "([^"]+)"/.exec(t.todo)?.[1]));
    }
    if (t.artifact === "consult") {
      if (!t.todo.includes("confirmation")) {
        return calls(run("consult_answer",
          { consult: t.key, answer: "Answer." }));
      }
      return calls(mode === "always-no" && t.agent === ASKER
        ? refuse(t.key) : agree(t.key));
    }
    if (made.opened) return calls();
    made.opened = true;
    return calls(run("consult", { to: "creative-director",
      question: "Which tone suits the offer?" }));
  } });
  await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
  return { r, made };
}

async function walked(mode: Mode) {
  const { r, made } = await rig(mode);
  const store = r.ports.store;
  const talk = async () => {
    const l = await store.list(CLIENT, "consult",
      (c) => c.channel === "consult");
    if (!l.ok) throw new Error(l.message);
    return l.records[0]!.record;
  };
  const rows = async () => {
    const l = await store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith("talk ") && !a.closedAt);
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record.owner);
  };
  const steps = async () => (await marketingConsultSteps(store, CLIENT,
    PERIOD)).map((s) => s.by);
  const day: { asks: number; steps: string[]; rows: string[] }[] = [];
  for (let h = 0; h < HOURS; h += 1) {
    if (h < 6 || (await steps()).length > 0) {
      await r.make().runClient({ client: CLIENT, period: PERIOD });
    }
    await r.make().wakeTalks(CLIENT);
    // hourly walks make the askings due at 0, 10 and 60 in three hours
    if (h % 24 === 2) {
      day.push({ asks: made.asks, steps: await steps(),
        rows: await rows() });
    }
    r.host.test.clock.advance(3_600_000);
  }
  const t = await talk();
  return { r, made, day, t, hold: await marketingTalkHold(store, CLIENT) };
}

describe("a no to a ruling, walked", () => {
  it("is answered by the manager, and the talk ends", async () => {
    const got = await walked("answers");
    expect(got.t.state).toBe("confirmed");
    expect(got.made).toMatchObject({ rulings: 2, noes: 4, asks: 2 });
    expect(got.hold ?? "").not.toContain(`${got.t.id} (`);
  }, 60000);

  it("with a silent manager has a row on day one, asked on", async () => {
    const got = await walked("silent");
    expect(got.t.state).toBe("answered");
    for (const [i, d] of got.day.entries()) {
      // the hand-over's receiver still owes its word on the first day
      expect(d.steps).toEqual(i ? [MD] : [MD, "marketing-strategist"]);
      // and its row, until that word is given
      expect(d.rows).toEqual(Array(i ? 1 : 2).fill("account-manager"));
    }
    // four times a day after the first six hours, and no count ends it
    expect(got.day.at(-1)!.asks - got.day.at(-2)!.asks).toBe(4);
    expect(got.hold).toContain(`${got.t.id} (${ASKER} with `
      + `creative-director, job not told, waits for ${MD})`);
  }, 60000);

  it("after the third ruling has a row and is answered at each coming "
    + "back", async () => {
    const got = await walked("always-no");
    expect(got.t.state).toBe("answered");
    for (const [i, d] of got.day.entries()) {
      expect(d.rows).toEqual(Array(i ? 1 : 2).fill("account-manager"));
    }
    // no count ends it (LEDGER 5dg), and no run spends without a pause
    const bought = got.day.at(-1)!.asks - got.day.at(-2)!.asks;
    expect(bought).toBeGreaterThan(0);
    expect(bought).toBeLessThanOrEqual(4);
    expect(got.made.rulings).toBeGreaterThan(3);
    expect(got.hold).toContain(`${got.t.id} (`);
  }, 60000);
});
