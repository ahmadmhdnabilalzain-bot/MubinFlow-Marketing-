// No client piece carries generated music until the right plan is in
// place (org/settled/films.json, "music-plan"): off unless set.
import { describe, expect, it } from "vitest";
import { CLIENT, request, rig, scripted, sheet } from "./kit";

const ask = async (musicPlanInPlace: boolean) => {
  const s = scripted();
  const r = await rig({ http: s.http, musicPlanInPlace });
  const ref = await sheet(r, { kind: "music", prompt: "warm strings" });
  const req = request("music", { requestSheet: ref,
    asked: { format: "mp3", lengthSeconds: 6 } });
  return { got: await r.media.estimate(CLIENT, req), seen: s.seen };
};

describe("generated music in a client piece", () => {
  it("is refused while the plan is not in place, before any call",
    async () => {
      const { got, seen } = await ask(false);
      expect(got).toMatchObject({ ok: false, code: "invalid-input" });
      expect((got as { message: string }).message).toContain("music plan");
      expect(seen).toEqual([]);
    });
  it("is priced once the setting says it is", async () => {
    expect((await ask(true)).got).toMatchObject({ ok: true });
  });
});
