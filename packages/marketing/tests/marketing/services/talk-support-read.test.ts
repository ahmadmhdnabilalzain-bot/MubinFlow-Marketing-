// The new reply to a ruled support matter, read by the passing seat
// with the real `talk_close` on the task made for it, then sent.
import { describe, expect, it } from "vitest";
import {
  marketingTalkConfirm, marketingTalkRaise, marketingTalkRule,
} from "@payroll/engine/marketing";
import { marketingAnswerSupport, marketingFileSupport,
  type MarketingSupportDrafter } from "../../../src/marketing";
import { marketingTalkFollow } from
  "../../../src/marketing/services/talks";
import { tryCounter } from "../try-counter-kit";
import { CLIENT, m2aRig } from "./m2a-kit";
import { close } from "./talk-kit";

const AT = "2026-12-20T09:00:00.000Z";
const draft: MarketingSupportDrafter = async (a) => ({ ok: true,
  en: a.note ? "It is sent on Monday." : "We have sent it again.",
  ar: "أرسلناه.", settled: a.round > 1 });

describe("a new support reply", () => {
  it("is sent once the passing seat closes it with the tool", async () => {
    const r = await m2aRig();
    const store = r.ports.store;
    const env = { limit: tryCounter(), store, fallbackClient: CLIENT,
      now: () => AT };
    await marketingFileSupport(env, { client: null, topic: "delivery",
      visitor: "v-1", email: "visitor@placeholder.example",
      message: "Where is my file?", lang: "en" });
    await marketingAnswerSupport(env, draft);
    const got = await store.list(CLIENT, "consult",
      (c) => c.channel === "support");
    if (!got.ok) throw new Error(got.message);
    const { record, version } = got.records[0]!;
    await store.transaction(CLIENT, async (tx) => {
      const up = marketingTalkRaise(record);
      if (!up.ok) throw new Error(up.why);
      let m = marketingTalkRule(up.talk, up.talk.ruler!,
        "Say when it is sent.", AT, false);
      for (const who of [up.talk.asker, up.talk.to]) {
        if (!m.ok) throw new Error(m.why);
        m = marketingTalkConfirm(m.talk, who, "I have the ruling.", AT);
      }
      if (!m.ok) throw new Error(m.why);
      await marketingTalkFollow(tx, m.talk, version,
        { now: AT, period: "2026-12-01-31d" });
      return { ok: true as const };
    });
    await marketingAnswerSupport(env, draft);
    const said = await close(r, record.id, record.asker, true,
      "That is what was ruled.");
    expect(said.ok, said.message).toBe(true);
    await marketingAnswerSupport(env, draft);
    const out = await store.list(CLIENT, "client-message",
      (x) => x.reason === "support-reply");
    expect(out.ok && out.records.map((x) => x.record.text.en))
      .toEqual(["It is sent on Monday."]);
  });
});
