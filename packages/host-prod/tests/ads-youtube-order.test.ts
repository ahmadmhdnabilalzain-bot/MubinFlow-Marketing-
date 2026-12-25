// What the specialist is asked, and what the client is shown before
// approving a YouTube ad: the film is named by its link, not shown.
import { ADS_EMIRATES } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { bidderOf } from "../src/ads-bidder";
import { adsMaker } from "../src/ads-maker";

const FILM = "https://youtu.be/dQw4w9WgXcQ";
const form = { order: "o1", client: "c", goal: "visits",
  emirates: [...ADS_EMIRATES],
  languages: ["english"],
  accounts: { "youtube-film": FILM } } as never;
const line = { platform: "youtube", adAccountId: "a", dailyAed: 19,
  days: 30, totalAed: 570 } as const;

describe("a YouTube order", () => {
  it("asks the ads specialist, by name, for the click cap", async () => {
    const asked: { role: string; task: string }[] = [];
    const bid = bidderOf(async (a) => { asked.push(a);
      return '{"cpcAed": 1.4, "reason": "small budget"}'; },
    async () => form);
    expect(await bid("c", "o1", line))
      .toEqual({ aed: 1.4, why: "small budget" });
    expect(asked[0]!.role).toBe("ppc-specialist");
    expect(asked[0]!.task).toContain("19");
    expect(asked[0]!.task).toContain("visits");
  });
  it("has no cap with no model door, or an answer it cannot read",
    async () => {
      await expect(bidderOf(null, async () => form)("c", "o1", line))
        .rejects.toThrow(/specialist/);
      await expect(bidderOf(async () => "maybe", async () => form)(
        "c", "o1", line)).rejects.toThrow(/specialist/);
    });
  it("puts the film on the ad the client approves", async () => {
    const make = adsMaker({ form: async () => form,
      brief: async () => ({ business: "K", sector: "bakery",
        goals: "visits", tone: "warm" }),
      ask: async () => '{"ads":[{"platform":"youtube","en":"Warm bread"}]}' });
    const [ad] = await make("c", "o1", { platforms: [line] } as never,
      undefined);
    expect(ad!.film).toBe(FILM);
  });
});
