// A side's no to a ruling that the work stands is not lost: it is filed
// and goes back to the manager, who answers it.
import { describe, expect, it } from "vitest";
import { rule } from "./refused-kit";
import { asked, answer, close, talkOf } from "./talk-kit";
import { m2aRig } from "./m2a-kit";

const TO = "marketing-strategist";

describe("a ruling that stands, refused", () => {
  it("keeps the no and asks the manager", async () => {
    const r = await m2aRig();
    const { id } = await asked(r);
    await answer(r, id, TO, "Warm.");
    for (let n = 1; n <= 3 && !(await talkOf(r, id)).ruler; n += 1) {
      await close(r, id, "copywriter", false, `Not yet ${n}.`);
      if (n < 3) await answer(r, id, TO, `Warm ${n}.`);
    }
    const ruler = (await talkOf(r, id)).ruler!;
    expect((await rule(r, id, ruler, { stands: true })).ok).toBe(true);
    const no = await close(r, id, "copywriter", false, "It misses tone.");
    expect(no.message ?? "").toBe("");
    const t = await talkOf(r, id);
    expect(t.turns!.at(-1)).toMatchObject({ by: "copywriter",
      kind: "again", text: "It misses tone." });
    expect(t.state).not.toBe("confirmed");
    expect((await rule(r, id, ruler, { stands: true })).ok).toBe(true);
  });
});
