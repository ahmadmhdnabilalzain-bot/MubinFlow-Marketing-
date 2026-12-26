// A lesson decision ruled not to stand is acted on once the decider has
// changed the lesson and the proposer has read the change and said yes.
import { describe, expect, it } from "vitest";
import {
  marketingTalkConfirm, marketingTalkDue, marketingTalkRaise,
  marketingTalkRule,
} from "@payroll/engine/marketing";
import { marketingTalkFollow } from
  "../../../src/marketing/services/talks";
import { ASK, CLIENT, approved, rig } from "./lesson-kit";
import { close, talkOf } from "./talk-kit";

const AT = "2026-12-26T09:00:00.000Z";

async function ruled() {
  const x = await rig();
  const lesson = await approved(x, {}, true);
  const l = await x.r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "lesson");
  const id = l.ok ? l.records[0]!.record.id : "";
  await x.r.ports.store.transaction(CLIENT, async (tx) => {
    const got = await tx.get(CLIENT, "consult", id);
    if (!got.ok) throw new Error(got.message);
    const up = marketingTalkRaise(got.record);
    if (!up.ok) throw new Error(up.why);
    let m = marketingTalkRule(up.talk, up.talk.ruler!, "Take it back.",
      AT, false);
    for (const who of [up.talk.asker, up.talk.to]) {
      if (!m.ok) throw new Error(m.why);
      m = marketingTalkConfirm(m.talk, who, "I have the ruling.", AT);
    }
    if (!m.ok) throw new Error(m.why);
    await marketingTalkFollow(tx as never, m.talk, got.version,
      { now: AT, period: "2026-12-01-31d" });
    return { ok: true as const };
  });
  const rg = { ...x.r, tools: x.tools };
  return { x, lesson, id, rg,
    due: async () => marketingTalkDue(await talkOf(rg, id)) };
}

describe("a lesson decision ruled not to stand", () => {
  it("stays owed until the lesson is changed and read", async () => {
    const a = await ruled();
    expect(await a.due()).toBe(true);
    const host = await a.x.as("account-manager", "show", "client-update");
    const d = ASK(await host.call("lesson_decide", { client: CLIENT,
      id: a.lesson, decision: "retire", reason: "Taken back as ruled." }));
    expect(d.ok, d.message).toBe(true);
    expect(await a.due()).toBe(true);
    const y = await close(a.rg, a.id, "creative-director", true,
      "It is retired.");
    expect(y.ok, y.message).toBe(true);
    expect(await a.due()).toBe(false);
  });
});
