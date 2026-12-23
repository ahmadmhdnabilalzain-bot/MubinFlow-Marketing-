// A provider call that throws may have been charged: it is recorded so,
// and not made again without a redo that says why.
import { describe, expect, it } from "vitest";
import { said, storeDoc, CLIENT } from "./m2a-kit";
import { ask, make, mkRig, planBody } from "./mk-kit";

describe("a provider call that throws", () => {
  it("is kept as maybe charged and is not repeated blind", async () => {
    const r = await mkRig({ plan: "none" });
    await storeDoc(r, "generation-plan", 1, "signed-off",
      { signOff: { by: "creative-director", date: "2026-12-06" } },
      CLIENT, false, (b: never) => planBody(b));
    let calls = 0;
    r.media.media.generate = async () => {
      calls += 1;
      throw new Error("the line dropped");
    };
    const host = await r.run("generation-specialist");
    const a = ask(await host.call("media_make",
      make("still-one", "make-key-0001")));
    expect(said(a)).toMatch(/may have been charged/);
    const b = ask(await host.call("media_make",
      make("still-one", "make-key-0001")));
    expect(b.output).toMatchObject({ state: "failed-charged",
      replayed: true });
    const c = ask(await host.call("media_make",
      make("still-one", "make-key-0002")));
    expect(said(c)).toMatch(/redo-refused/);
    expect(calls).toBe(1);
  });
});
