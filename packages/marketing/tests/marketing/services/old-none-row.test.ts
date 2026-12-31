// A store written before the licence held payment: an order confirmed on
// "none" with its row still waiting. It opens, and the row is answered.
import { describe, expect, it } from "vitest";
import { marketingChatKey, marketingPeriodFrom, marketingPeriodKey }
  from "@payroll/contract";
import { marketingAskAnswer, marketingAsks }
  from "../../../src/marketing";
import { marketingAskRowKey }
  from "../../../src/marketing/services/asked-row";
import { marketingKeyedId }
  from "../../../src/marketing/services/common";
import { chatRig, CLIENT } from "./intake-chat-kit";

const AT = "2026-12-07T09:00:00.000Z";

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
    expect(await marketingAskAnswer(s, CLIENT, id, "Seen: none needed"))
      .toBe(true);
    const row = await s.get(CLIENT, "task", id);
    expect(row.ok && row.record.state).toBe("queued");
    expect(await marketingAsks(s, CLIENT)).not.toContainEqual(
      expect.objectContaining({ id, state: "waiting-for-person" }));
  });
});
