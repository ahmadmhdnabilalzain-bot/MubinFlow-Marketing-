import { describe, expect, it } from "vitest";
import { runSocialChain } from "../src";
import { pattern } from "./media";
import { handleOf, RIVALS, world, type Shape } from "./world";

// Small accounts keep these runs short; every one has fewer than 30
// posts, which is itself part of what is tested.
const tiny = (o: Partial<Shape> = {}): Shape => ({
  client: pattern(6, ["pic", "reel", "pic"]),
  rival: pattern(4, ["reel", "pic", "motion", "car"]), ...o });

describe("a walled rival", () => {
  it("is recorded, and the next ranked rival takes its place", async () => {
    const w = world(tiny({ walled: [handleOf("Snoozy")] }));
    const r = await runSocialChain(w.input, w.seams);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const s = r.record.study;
    const snoozy = s.roster.find((x) => x.handle === "snoozy")!;
    expect(snoozy.state).toBe("walled");
    expect(snoozy.reason).toMatch(/login_required/);
    expect(s.rivals.map((x) => x.handle)).toEqual(["littlehaven",
      "cotcrib", "nestlings", "oakbaby", "dreamcot"]);
    expect(s.roster.map((x) => x.state)).toEqual(["studied", "studied",
      "studied", "walled", "studied", "studied"]);
    expect(r.record.bars.comparison.rivals).toHaveLength(5);
  });

  it("stops the chain when no rival is left to take its place",
    async () => {
      const w = world(tiny({ walled: ["snoozy"] }));
      const r = await runSocialChain({ ...w.input, spare: 0 }, w.seams);
      expect(r.ok).toBe(false);
      if (r.ok) return;
      expect(r.stopped).toMatchObject({ ok: false, stopped: true,
        step: "study" });
      expect(r.stopped.reason).toMatch(/4 of 5 rivals/);
      expect(r.stopped.reason).toMatch(/@snoozy walled/);
      expect(w.writer.calls).toBe(0);
      expect(r.record.plan).toBeUndefined();
      expect(r.record.bars).toBeUndefined();
      expect(r.record.shortlist?.top).toHaveLength(5);
    });

  it("stops the chain when the client's own account is walled",
    async () => {
      const w = world(tiny({ walled: ["nurserynook.ae"] }));
      const r = await runSocialChain(w.input, w.seams);
      expect(r.ok).toBe(false);
      if (r.ok) return;
      expect(r.stopped.step).toBe("study");
      expect(r.stopped.reason).toMatch(/client's account @nurserynook.ae/);
      expect(r.stopped.reason).toMatch(/walled/);
    });
});

describe("fewer than five rivals", () => {
  it("stops at the rival search and says how many were found",
    async () => {
      const drop = RIVALS.slice(2).map((x) => x.host);
      const w = world(tiny({ drop }));
      const r = await runSocialChain(w.input, w.seams);
      expect(r.ok).toBe(false);
      if (r.ok) return;
      expect(r.stopped.step).toBe("rivals");
      expect(r.stopped.reason).toBe("2 verified rivals found, 5 needed");
      expect(r.record.profile?.counts.total).toBe(4);
      expect(r.record.study).toBeUndefined();
      expect(r.record.steps.at(-1)).toMatchObject({ step: "rivals",
        ok: false });
    });

  it("stops at the study when rivals have no posts to study",
    async () => {
      const w = world(tiny({ noPosts: ["littlehaven", "cotcrib"] }));
      const r = await runSocialChain({ ...w.input, spare: 1 }, w.seams);
      expect(r.ok).toBe(false);
      if (r.ok) return;
      expect(r.stopped.step).toBe("study");
      expect(r.stopped.reason).toMatch(/4 of 5 rivals/);
      expect(r.stopped.reason).toMatch(/no posts to study/);
    });
});

describe("an account with fewer than 30 posts", () => {
  it("is studied in full and the record says so", async () => {
    const w = world(tiny());
    const r = await runSocialChain(w.input, w.seams);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const c = r.record.study.client;
    expect(c.posts).toBe(6);
    expect(c.note).toBe("only 6 posts exist, fewer than the 30 asked "
      + "for; all were studied");
    expect(c.account.listing.all).toBe(true);
    const notes = r.record.study.roster.filter((x) => x.state === "studied")
      .map((x) => x.reason);
    expect(notes.every((n) => /only 4 posts/.test(n ?? ""))).toBe(true);
  });

  it("stops when the client has none at all", async () => {
    const w = world(tiny({ noPosts: ["nurserynook.ae"] }));
    const r = await runSocialChain(w.input, w.seams);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.stopped.step).toBe("study");
    expect(r.stopped.reason).toMatch(/no posts to study/);
  });
});

describe("the first step", () => {
  it("stops when the shop read finds no products", async () => {
    const w = world(tiny({ emptyShop: true }));
    const r = await runSocialChain(w.input, w.seams);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.stopped).toMatchObject({ step: "shop",
      reason: "the shop read found no products" });
    expect(r.record.shortlist).toBeUndefined();
    expect(w.searchSeen).toEqual([]);
  });
});
