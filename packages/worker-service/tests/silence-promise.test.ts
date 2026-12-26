// A date the client was told is a promise: a later change of choice
// never brings approval forward, and a date that moves is told. And the
// team hears of a campaign idea left unpicked by a "never" client.
import { describe, expect, it } from "vitest";
import { HOUR, MIX1, monthRig, type Kit } from "./social-month-kit";

/** A month whose client changes their choice along the way. */
function month(first: number | null, o: Partial<Kit> = {}) {
  let choice = first;
  const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true,
    settings: () => ({ ok: true,
      record: { silenceApprovesAfterHours: choice } }), ...o });
  return { ...r, choose: (h: number | null) => { choice = h; } };
}
type R = ReturnType<typeof month>;
const run = async (r: R, hours: number, step = 3) => {
  for (let h = 0; h < hours; h += step) { r.hours(step); await r.tick(); }
};
const approved = async (r: R) => (await r.state())!.pieces.filter(
  (p) => p.approvedBy === "silence").length;
const notices = async (r: R) => (await r.msgs()).filter((m) =>
  m.key.includes("/window/")).map((m) => m.en);
const ideas = async () => ({ options: [{ say: "a" }, { say: "b" },
  { say: "c" }], pick: 1 });

describe("posts", () => {
  it("a shorter choice never brings the told window forward", async () => {
    const r = month(72, { plan: false });
    await r.tick(); await run(r, 9);
    r.choose(48);
    await run(r, 60);
    expect(await approved(r)).toBe(0);
    await run(r, 9);
    expect(await approved(r)).toBe(12);
    expect(await notices(r)).toEqual([]);
  });
  it("a longer choice moves the date and the client is told it",
    async () => {
      const r = month(48, { plan: false });
      await r.tick(); await run(r, 9);
      r.choose(72);
      await run(r, 60);
      expect(await approved(r)).toBe(0);
      expect(await notices(r)).toEqual([expect.stringMatching(
        /is approved before .*24 Dec/)]);
      await run(r, 9);
      expect(await approved(r)).toBe(12);
    });
  it("from never to 48: the client is told and the window runs from then",
    async () => {
      const r = month(null, { plan: false });
      await r.tick(); await run(r, 99);
      r.choose(48);
      await run(r, 48);
      expect(await approved(r)).toBe(0);
      expect(await notices(r)).toHaveLength(1);
      await run(r, 9);
      expect(await approved(r)).toBe(12);
    });
});

describe("scripts and ideas", () => {
  const scripts = async (r: R) => (await r.state())!.pieces.filter(
    (p) => p.scripting?.status === "approved").length;
  it("a script keeps the date it was told when the choice shortens",
    async () => {
      const r = month(72);
      await r.tick(); await run(r, 3);
      r.choose(48);
      await run(r, 66);
      expect(await scripts(r)).toBe(0);
      await run(r, 6);
      expect(await scripts(r)).toBe(6);
    });
  it("an idea keeps the window it was told", async () => {
    const r = month(72);
    r.ports.directions = ideas as never;
    await r.tick(); await run(r, 3);
    r.choose(48);
    await run(r, 66);
    expect((await r.state())!.direction!.chosen).toBeUndefined();
    await run(r, 6);
    expect((await r.state())!.direction!.by).toBe("silence");
  });
});

describe("a never client who has not picked an idea", () => {
  it("is one matter for the team after 48 hours, closed on the pick",
    async () => {
      const r = month(null);
      r.ports.directions = ideas as never;
      const team = () => r.rec.get<{ status: string }>("senior-queue",
        "demo-bakery/o1/idea-not-picked");
      await r.tick(); await run(r, 45);
      expect(await team()).toBeUndefined();
      await run(r, 6);
      expect((await team())?.status).toBe("open");
      r.acts.push({ id: "a1", at: r.now(), kind: "direction",
        piece: "direction", text: "1" });
      await run(r, 3);
      expect((await team())?.status).toBe("closed");
    });
});
