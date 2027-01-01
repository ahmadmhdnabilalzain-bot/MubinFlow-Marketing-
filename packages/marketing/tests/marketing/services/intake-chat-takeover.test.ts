// A reply a gate refuses goes back with the reason. When the chat
// agent's tries are spent the account manager's seat takes the reply,
// with every reason; no held line is ever said in its place.
import { describe, expect, it } from "vitest";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, NEW_FLOOR, READBACK, chatRig, type Script,
  heldRig, HELD,
} from "./intake-chat-kit";

const OPEN = { client: CLIENT, order: "o-1", service: "website" } as never;
/** Claims ready with nothing gathered: a gate refuses it. */
const bare: Script = () => ({ say: "Ready to go?", ready: true });
const good: Script = () => ({ say: "What does the business do?" });

const told = async (rig: Awaited<ReturnType<typeof chatRig>>) => {
  const st = await rig.chat.state(CLIENT);
  if (!st.ok) throw new Error("no state");
  return st.record;
};

describe("a refused reply", () => {
  it("is taken by the account manager after the tries", async () => {
    const rig = await heldRig([good, bare, bare, bare, bare, good]);
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, "A bakery");
    expect(r.ok).toBe(true);
    const calls = rig.seen.slice(1);
    expect(calls.map((c) => c.takenOver ?? false))
      .toEqual([false, false, false, false, true]);
    expect(calls[4]!.notice).toContain("website");
    expect((await told(rig)).turns.at(-1)?.text)
      .toBe("What does the business do?");
  });
  it("leaves the words unanswered, never a stock line", async () => {
    const rig = await heldRig([good, bare]);
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, "A bakery");
    expect(r).toMatchObject({ ok: false, code: "agent-refused" });
    expect(rig.seen.slice(1).filter((c) => c.takenOver)).toHaveLength(4);
    const st = await told(rig);
    expect(st.turns.at(-1)?.from).toBe("client");
    expect(st.notice).toContain("website");
  });
  it("keeps every gap of the reviewer", async () => {
    const gaps = ["one", "two", "three", "four", "five"];
    const fin = { say: `Shall I send this? ${READBACK}`, floor: NEW_FLOOR,
      brief: BRIEF, brandSource: BRAND_NONE, ...GUARD, ready: true };
    const rig = await heldRig([good, () => fin as never],
      [{ ...HELD, enough: false, gaps, later: gaps,
        words: "Not yet." }]);
    await rig.chat.start(OPEN);
    await rig.chat.reply(CLIENT, "Everything, in one go.");
    expect(rig.seen.at(-1)!.state.review?.gaps).toEqual(gaps);
    expect(rig.seen.at(-1)!.notice).toContain("one; two; three; four; five");
  });
});
