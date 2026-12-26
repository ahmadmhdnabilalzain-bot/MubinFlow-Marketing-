// REVIEW: a YouTube ad in two languages is one ad with a line each, so
// each line is judged by itself, and the writer is told the limit.
import { describe, expect, it, vi } from "vitest";
import { adsFormGate } from "../src/ads-checkout";
import { adsFormStore } from "../src/ads-form";
import { adsMaker, creativesFrom } from "../src/ads-maker";
import { giveAdFiles } from "./ads-files-kit";
import { CLIENT, freshDb, host } from "./kit";

const plan = { platforms: [{ platform: "youtube" }] } as never;
const answer = (en: string, ar: string) =>
  JSON.stringify({ ads: [{ platform: "youtube", en, ar }] });

describe("the YouTube ad's words", () => {
  it("takes two lines of up to 90 characters each", () => {
    const made = creativesFrom(answer("Fresh bread baked every morning "
      + "in our own oven in Dubai, ready by seven",
    "خبز طازج يخبز كل صباح في فرننا في دبي، جاهز في السابعة"), plan, [],
    ["en", "ar"]);
    expect(made).toMatchObject({ ok: true });
  });
  it("holds a line over 90 characters", () => {
    expect(creativesFrom(answer("a".repeat(91), ""), plan, [], ["en"]))
      .toMatchObject({ ok: false });
  });
  it("tells the writer YouTube's limit", async () => {
    let told = "";
    const make = adsMaker({
      ask: async (a: { system: string }) => {
        told = a.system;
        return answer("Fresh bread", "");
      },
      form: async () => ({ client: "c", goal: "visits", emirates: [],
        languages: ["english"] }),
      brief: async () => ({ business: "Bakery", sector: "food",
        goals: "visits", tone: "plain" }),
    } as never);
    await make("c", "o", plan);
    expect(told).toMatch(/youtube[^.;]*90/);
  });
});

const NAME = "The Very Long Bakery Name Of Dubai Marina";

describe("a business name longer than the ad shows", () => {
  it.each(["youtube", "snapchat"])("is not paid for on %s", async (x) => {
    const h = await host(await freshDb());
    const z = h.config.vendors.zernio as { on: boolean; live: boolean;
      keySecret?: string };
    z.on = true; z.live = true; z.keySecret = "k";
    vi.spyOn(h.vault, "open").mockResolvedValue("test-key" as never);
    const get = h.ports.store.get.bind(h.ports.store);
    vi.spyOn(h.ports.store, "get").mockImplementation((async (
      c: string, area: string, id: string) => area === "profile"
      ? { ok: true, record: { names: { en: NAME } }, version: 1 }
      : get(c, area as never, id)) as never);
    await adsFormStore(h.db, h.time.iso).save(CLIENT, "o-1", {
      platforms: [{ platform: x, adAccount: null }], goal: "visits",
      emirates: ["dubai"], languages: ["english"],
      monthlyAdBudgetAed: 9000, tier: null, accounts: {
        "snapchat-profile": "0f8fad5b-d9cb-469f-a165-70867728950e",
        "youtube-film": "https://youtu.be/dQw4w9WgXcQ",
        "youtube-own": "yes",
        "youtube-site": "https://bakery.example" } });
    await giveAdFiles(h, CLIENT);
    expect(await adsFormGate(h).readyToPay(CLIENT,
      { id: "o-1", service: "paid-social" }))
      .toContain("business name");
  });
});
