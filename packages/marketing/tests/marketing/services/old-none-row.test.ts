// A store written before the licence held payment: an order confirmed on
// "none" with its row still waiting. The chat opens; the row, and the
// door, move only on the team's "settled: ...".
import { describe, expect, it } from "vitest";
import { marketingChatKey, marketingPeriodFrom, marketingPeriodKey }
  from "@payroll/contract";
import { marketingAskAnswer, marketingAsks, marketingListMissing }
  from "../../../src/marketing";
import { marketingMustRuled }
  from "../../../src/marketing/services/must-rulings";
import { marketingAskRowKey }
  from "../../../src/marketing/services/asked-row";
import { marketingKeyedId }
  from "../../../src/marketing/services/common";
import { chatRig, CLIENT } from "./intake-chat-kit";
import { giveList, readWhole } from "./list-kit";

const AT = "2026-12-07T09:00:00.000Z";

const ONCE = "your approval once more: open the chat, read your "
  + "answers and press Approve";

describe("a row the earlier road left", () => {
  it("is read, listed and answered; its chat still loads", async () => {
    const { r, chat } = await chatRig([], []);
    const s = r.ports.store;
    const record = { client: CLIENT, order: "o-old", service: "website",
      sector: "food-drink", status: "confirmed", confirmedAt: AT,
      scenario: "new", study: null, ready: true, startedAt: AT,
      floor: { licence: { value: "We have none.", at: AT, said: "0" } },
      turns: [{ from: "client", text: "We have none.", at: AT }],
      uploads: [], benchmarks: [], brief: {}, briefVersion: 1 };
    expect(await s.create(CLIENT, "intake-chat", record as never))
      .toMatchObject({ ok: true });
    // the row exactly as that road filed it: keyed by client and line
    const id = marketingKeyedId("legal-lack", CLIENT, "licence");
    expect(await s.create(CLIENT, "task", { id, client: CLIENT,
      agent: "account-manager", artifact: "escalation", step: "start",
      version: 1, key: marketingAskRowKey("legal", id), builtFrom: [],
      period: marketingPeriodKey(marketingPeriodFrom("2026-12-07", 30)!),
      state: "waiting-for-person", createdAt: AT,
      todo: "Legal must missing (order o-old): the client has no licence."
        + " Nothing but the brief is made until you answer this row. "
        + "Their words: \"We have none.\"" })).toMatchObject({ ok: true });
    const got = await s.get(CLIENT, "intake-chat",
      marketingChatKey(CLIENT, "website"));
    expect(got.ok && got.record.status).toBe("confirmed");
    expect(await chat.start({ client: CLIENT, order: "o-old",
      service: "website" })).toMatchObject({ ok: false, code: "exists" });
    expect((await marketingAsks(s, CLIENT)).map((x) => x.id))
      .toEqual([id]);
    await marketingAskAnswer(s, CLIENT, id, "Seen: none needed");
    const row = await s.get(CLIENT, "task", id);
    expect(row.ok && row.record.state).toBe("waiting-for-person");
  });
});

/** A website order, not paid, confirmed on "none", with the row
 * the earlier road filed for it. */
async function confirmedOnNone(rowOrder = "o-old") {
  const { r } = await chatRig([], []);
  const s = r.ports.store;
  await giveList(s, CLIENT, "o-old", "website");
  const key = marketingChatKey(CLIENT, "website");
  const had = await s.get(CLIENT, "intake-chat", key);
  if (!had.ok) throw new Error(had.message);
  const licence = { value: "We have none.", at: AT, said: "0" };
  await s.replace(CLIENT, "intake-chat", { ...had.record,
    sector: "food-drink", floor: { ...had.record.floor, licence },
    turns: [{ from: "client", text: "We have none.", at: AT }] },
  had.version);
  const id = marketingKeyedId("legal-lack", CLIENT, "licence");
  await s.create(CLIENT, "task", { id, client: CLIENT,
    agent: "account-manager", artifact: "escalation", step: "start",
    version: 1, key: marketingAskRowKey("legal", id), builtFrom: [],
    period: marketingPeriodKey(marketingPeriodFrom("2026-12-07", 30)!),
    state: "waiting-for-person", createdAt: AT,
    todo: `Legal must missing (order ${rowOrder}): no licence.` });
  const door = () => marketingListMissing(s, CLIENT, "website", "o-old");
  const state = async () => {
    const t = await s.get(CLIENT, "task", id);
    return t.ok ? t.record.state : t.code;
  };
  return { s, id, key, door, state };
}

describe("the team's answer to an earlier row", () => {
  it("\"settled: ...\" opens the door and is kept on the chat", async () => {
    const x = await confirmedOnNone();
    const shut = await x.door();
    expect(shut).toHaveLength(1);
    expect(await marketingAskAnswer(x.s, CLIENT, x.id,
      "settled: exempt, DET letter seen")).toBe(true);
    expect(await x.state()).toBe("queued");
    // the ruling came after the verdict: one over it is owed
    expect(await x.door()).toEqual([ONCE]);
    const got = await x.s.get(CLIENT, "intake-chat", x.key);
    if (!got.ok) throw new Error(got.message);
    const ruled = await marketingMustRuled(x.s, got.record);
    expect(ruled.musts?.["licence"]?.ruling).toMatchObject({ row: x.id });
    readWhole(ruled);
    await x.s.replace(CLIENT, "intake-chat", ruled, got.version);
    expect(await x.door()).toEqual([]);
  });
  it.each(["not settled", "Seen: none needed"])(
    "\"%s\" keeps the row and the door", async (answer) => {
      const x = await confirmedOnNone();
      await marketingAskAnswer(x.s, CLIENT, x.id, answer);
      expect(await x.state()).toBe("waiting-for-person");
      expect(await x.door()).toHaveLength(1);
    });
  it("a ruling for another order does not open this one", async () => {
    const x = await confirmedOnNone("o-earlier");
    await marketingAskAnswer(x.s, CLIENT, x.id, "settled: exempt");
    expect(await x.door()).toHaveLength(1);
  });
});
