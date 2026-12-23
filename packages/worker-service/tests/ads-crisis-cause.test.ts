// A level 1 alert needs a known cause, and the only cause we hold is
// the one the client files. One signal alone is watched without it.
import { describe, expect, it } from "vitest";
import { CAUSE_DAYS, type CrisisCause } from "../src/ads-crisis-cause";
import type { AdsInbound } from "../src/ads-ports";
import { crisis, say } from "./ads-crisis-kit";
import { at, C } from "./ads-kit";

/** Five people use a boycott word (one signal, not a safety one). */
const boycott = (from?: string): AdsInbound[] => Array.from({ length: 5 },
  (_, i) => say(`b${i}`, "boycott them", at(29 + i / 10), "meta", from));
const cause = (over: Partial<CrisisCause> = {}): CrisisCause => ({ id: "c1",
  at: at(20), by: "Owner", signedInAs: C, about: "all",
  words: "our delivery was late", ...over });

async function watched(filed: CrisisCause[], inbox = boycott()) {
  const r = await crisis({ causes: async () => filed,
    baseline: async () => undefined });
  r.t.inbox = inbox;
  await r.watch(at(30));
  return r;
}
const levels = async (r: Awaited<ReturnType<typeof watched>>) =>
  (await r.open()).map((a) => a.level);

describe("a known cause", () => {
  it("is what turns one signal into a level 1 alert", async () => {
    const without = await watched([]);
    expect(await levels(without)).toEqual([]);
    expect(without.calls).toEqual([]);
    const r = await watched([cause()]);
    expect(await levels(r)).toEqual([1]);
    expect((await r.open())[0]!.answerBy).toBe(at(30.5));
    expect(r.calls).toEqual(["pause:meta"].concat("pause:tiktok"));
    expect((await r.msgs()).some((m) => m.en.includes("Comments on")))
      .toBe(true);
    expect((await r.state())!.log.map((x) => x.what).join(" "))
      .toContain("cause from Owner: our delivery was late");
  });
  it("is raised by a cause filed after the first watch", async () => {
    const filed: CrisisCause[] = [];
    const r = await watched(filed);
    filed.push(cause({ at: at(30.2) }));
    await r.watch(at(30.5));
    expect(await levels(r)).toEqual([1]);
  });
  it("counts only the client's own, recent, on that platform", async () => {
    for (const x of [cause({ signedInAs: "another-client" }),
      cause({ at: at(30 - CAUSE_DAYS * 24 - 1) }), cause({ at: at(31) }),
      cause({ about: "tiktok" })]) {
      expect(await levels(await watched([x]))).toEqual([]);
    }
    expect(await levels(await watched([cause({ about: "meta" })])))
      .toEqual([1]);
  });
  it("needs three people, not one writing five times", async () => {
    expect(await levels(await watched([cause()], boycott("one"))))
      .toEqual([]);
  });
});
