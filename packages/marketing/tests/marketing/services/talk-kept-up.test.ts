// The same matter escalated again after its talk ended is a new talk.
import { describe, expect, it } from "vitest";
import { m2aRig, runFor } from "./m2a-kit";
import { answer, call, close, talkOf, type Rig } from "./talk-kit";

const BY = "copywriter";
const TO = "creative-director";
const ASK = { to: TO, reason: "conflict", urgent: false,
  summary: "Two directions disagree." };

/** The talk answered and ended by the two of them. */
async function end(r: Rig, id: string) {
  expect((await answer(r, id, TO, "Take the first.")).ok).toBe(true);
  expect((await close(r, id, BY, true)).ok).toBe(true);
}

describe("escalating a matter again", () => {
  it("opens a talk of its own once the first has ended", async () => {
    const r = await m2aRig();
    const h = await runFor(r, BY, "start", "copy-deliverable");
    const first = await call(h.host, "escalate", ASK);
    const same = await call(h.host, "escalate", ASK);
    // while it is open the second call is the same matter
    expect(same.output.talk).toBe(first.output.talk);
    await end(r, first.output.talk);
    const kept = await talkOf(r, first.output.talk);
    expect(kept.state).toBe("confirmed");
    const again = await call(h.host, "escalate", ASK);
    expect(again.output.talk).not.toBe(first.output.talk);
    expect((await talkOf(r, again.output.talk)).state).toBe("open");
    expect(await talkOf(r, first.output.talk)).toEqual(kept);
  });
});
