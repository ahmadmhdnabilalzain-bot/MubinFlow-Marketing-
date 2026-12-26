// A ruled attempt is acted on by a new attempt that the reviewer
// accepts, never by both sides saying yes.
import { describe, expect, it } from "vitest";
import {
  marketingTalkConfirm, marketingTalkDue, marketingTalkRaise,
  marketingTalkRule,
} from "@payroll/engine/marketing";
import { marketingTalkFollow } from
  "../../../src/marketing/services/talks";
import { CLIENT } from "./m2a-kit";
import { ask, judge } from "./mk-kit";
import { refusedAttempt, remake } from "./talk-n-probes";
import { talkOf } from "./talk-kit";

const AT = "2026-12-26T09:00:00.000Z";

/** The refused attempt's talk, ruled "does not stand" by the manager
 * and confirmed by both, then followed. */
async function ruled() {
  const a = await refusedAttempt();
  const store = a.r.ports.store;
  await store.transaction(CLIENT, async (tx) => {
    const got = await tx.get(CLIENT, "consult", a.id);
    if (!got.ok) throw new Error(got.message);
    const up = marketingTalkRaise(got.record);
    if (!up.ok) throw new Error(up.why);
    let m = marketingTalkRule(up.talk, up.talk.ruler!,
      "Make it again, warm.", AT, false);
    for (const who of [up.talk.asker, up.talk.to]) {
      if (!m.ok) throw new Error(m.why);
      m = marketingTalkConfirm(m.talk, who, "I have the ruling.", AT);
    }
    if (!m.ok) throw new Error(m.why);
    const t = m.talk;
    const bad = await marketingTalkFollow(tx as never, t, got.version,
      { now: AT, period: "2026-12-01-31d" });
    if (bad) throw new Error("not followed");
    return { ok: true as const };
  });
  return a;
}
const due = async (a: Awaited<ReturnType<typeof ruled>>) =>
  marketingTalkDue(await talkOf(a.r as never, a.id));

describe("an attempt ruled not to stand", () => {
  it("stays owed where nothing is made", async () => {
    const a = await ruled();
    expect(await due(a)).toBe(true);
    const t = await talkOf(a.r as never, a.id);
    const task = await a.r.ports.store.get(CLIENT, "task", t.consultTask);
    expect(task.ok && [task.record.agent, task.record.state])
      .toEqual(["generation-specialist", "queued"]);
  });
  it("is acted on once a new attempt is accepted", async () => {
    const a = await ruled();
    await remake(a.r, a.id);
    expect(await due(a)).toBe(true);
    ask(await a.q.call("media_make", judge("still-one", 2, "accept",
      { words: "The light is warm now." })));
    expect(await due(a)).toBe(false);
  });
  it("stays owed where the new attempt is refused", async () => {
    const a = await ruled();
    await remake(a.r, a.id);
    ask(await a.q.call("media_make", judge("still-one", 2, "refuse",
      { note: "Still cold" })));
    expect(await due(a)).toBe(true);
  });
  it("stays owed where the new file holds the old bytes", async () => {
    const a = await ruled();
    const files = a.r.ports.files;
    const read = files.read.bind(files);
    files.read = async (c: string, ref: string) => {
      const got = await read(c, ref);
      return got.ok ? { ...got, bytes: new Uint8Array([1, 2, 3]) } : got;
    };
    await remake(a.r, a.id);
    ask(await a.q.call("media_make", judge("still-one", 2, "accept",
      { words: "The light is warm now." })));
    expect(await due(a)).toBe(true);
  });
});
