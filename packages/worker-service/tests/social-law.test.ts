// A regulated client's post is read against the law pages before they
// see it, with no person of ours.
import { describe, expect, it } from "vitest";
import type { AdLawPort, AdLawVerdict } from "../src/ad-law";
import type { PieceState } from "../src/social-order-types";
import { act, rig, stub } from "./social-order-kit";

const AT = { page: "healthcare-advertising.md", line: 1, quote: "q" };
const NEED: AdLawVerdict = { verdict: "number", need: "medical-ad-permit",
  name: { en: "medical advertisement permit", ar: "تصريح" }, ...AT };
const NO: AdLawVerdict = { verdict: "not-allowed", why: "a cure", ...AT };

function world(read: AdLawPort["read"]) {
  const s = stub({}, { regulated: true });
  s.ports.law = { read, road: async () => "say the opening hours" };
  return { s, r: rig(s) };
}
const p1Needs: AdLawPort["read"] = async (q) =>
  q.words.join(" ").includes("p1") ? NEED : { verdict: "fine" };

describe("a regulated post", () => {
  it("shows an ordinary one with no question", async () => {
    const { r } = world(async () => ({ verdict: "fine" }));
    await r.tick();
    expect((await r.state())!.pieces.map((p: PieceState) => p.status))
      .toEqual(["waiting", "waiting", "waiting"]);
  });

  it("asks once for a number, then releases it", async () => {
    const { s, r } = world(p1Needs);
    await r.tick(); r.hours(1); await r.tick();
    const asked = (await r.keys()).filter((k) => k.includes("permit"));
    expect(asked).toHaveLength(1);
    const before = (await r.state())!.pieces.map((p: PieceState) => p.status);
    expect(before).toEqual(["held", "waiting", "waiting"]);
    act(s, { piece: "p1", kind: "permit-number", need: "medical-ad-permit",
      text: "MOH-48213" } as never);
    await r.tick(); r.hours(1); await r.tick();
    const p1 = (await r.state())!.pieces[0]!;
    expect(p1.status).toBe("waiting");
    expect(p1.caption.en).toContain("MOH-48213");
    expect(await r.rec.list("senior-queue")).toEqual([]);
  });

  it("is rewritten twice, takes another road, and never shown",
    async () => {
      const notes: string[] = [];
      const { s, r } = world(async (q) => q.words.join(" ").includes("p1")
        ? NO : { verdict: "fine" });
      s.ports.repair = async (_c, _o, p, why) => {
        notes.push(why.join(" ")); return p; };
      await r.tick();
      expect(notes).toHaveLength(3);
      expect(notes[2]).toContain("opening hours");
      expect((await r.state())!.pieces[0]!.status).toBe("held");
    });
});
