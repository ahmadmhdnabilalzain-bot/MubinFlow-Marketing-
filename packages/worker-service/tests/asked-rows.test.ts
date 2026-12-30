// A question for a person is on the team's list until it is answered; a
// client is reminded on the existing clock, then the team sees it too.
import { marketingAskAnswer, marketingAsks }
  from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { peopleRig } from
  "../../marketing/tests/marketing/services/people-kit";
import { askedRows } from "../src/asked-rows";
import { memoryRecords } from "../src/records";

const AT = "2026-12-05T09:00:00Z";
const ID = "8f1e4a2c-9d3b-4c6a-8e21-5b7f0a9c1d34";
const later = (hours: number) =>
  new Date(Date.parse(AT) + hours * 3_600_000).toISOString();
type Row = { status: string; kind: string; at: string; reasons: string[] };

async function rig(to: "client" | "team") {
  const r = await peopleRig();
  const s = r.host.ports.store;
  const records = memoryRecords();
  const w = await s.create(r.client, "task", { id: ID,
    client: r.client, agent: "copywriter", artifact: "escalation",
    step: "start", todo: "Asked a person (other): Which logo?",
    version: 1, key: `ask-${to}-ask-1`, builtFrom: [],
    period: "2026-12-01-31d", state: "waiting-for-person", createdAt: AT });
  if (!w.ok) throw new Error(w.message);
  const step = (now: string) =>
    askedRows(r.ports as never, records, r.client, now);
  /** The account manager's own words, put at `at`. */
  const said = async (at: string) => {
    const a = await s.create(r.client, "alarm", { client: r.client,
      kind: "talk-held", subject: `asked ${ID}`, raisedAt: AT,
      answerBy: later(24), figures: "a question", clientWords: "A matter",
      owner: "account-manager", shelf: "chat", answer: { by:
        "account-manager", at, kind: "action", reply: { do: "own-reply" },
      words: "Your logo?\nArabic: شعاركم؟" } });
    if (!a.ok) throw new Error(a.message);
  };
  const rows = async () => (await records.list<Row>("senior-queue"))
    .map((x) => x.value);
  const done = async (note: string) => {
    const [f] = await records.list<Row>("senior-queue");
    await records.put("senior-queue-work", f!.key,
      { of: f!.value.at, done: { note } });
  };
  return { r, s, records, step, rows, done, said };
}

describe("a question for the team", () => {
  it("has one row, and the note that ends it is the answer", async () => {
    const t = await rig("team");
    await t.step(AT);
    await t.step(later(1));
    expect(await t.rows()).toMatchObject([{ status: "open",
      kind: "agent-asks", reasons: ["Which logo?"] }]);
    await t.done("The blue one.");
    await t.step(later(2));
    await t.step(later(3));
    const got = await t.s.get(t.r.client, "task", ID);
    expect(got.ok && got.record.state).toBe("queued");
    expect(got.ok && got.record.todo).toContain("The blue one.");
    expect(await t.rows()).toMatchObject([{ status: "closed" }]);
  });
});

describe("a question for the client", () => {
  it("tells once the words are there, reminds, then the team", async () => {
    const t = await rig("client");
    const told = async () => {
      const sw = await t.s.get(t.r.client, "switch", t.r.client);
      if (!sw.ok) throw new Error(sw.message);
      const l = await t.r.ports.notify.list(t.r.client, { kind: "user",
        userId: sw.record.changedBy.userId, role: "client-owner" });
      return l.ok ? l.items.filter((i) => i.refersTo[0] === ID) : [];
    };
    await t.step(later(23));
    expect(await told()).toHaveLength(0);
    await t.said(later(20));
    await t.step(later(23));
    await t.step(later(24));
    expect(await told()).toHaveLength(1);
    await t.step(later(45));
    await t.step(later(46));
    expect(await told()).toHaveLength(2);
    expect(await t.rows()).toEqual([]);
    await t.step(later(49));
    expect(await t.rows()).toMatchObject([{ status: "open" }]);
    await marketingAskAnswer(t.s, t.r.client, ID, "Blue.");
    await t.step(later(50));
    expect(await t.rows()).toMatchObject([{ status: "closed" }]);
    expect(await marketingAsks(t.s, t.r.client)).toEqual([]);
  });
});
