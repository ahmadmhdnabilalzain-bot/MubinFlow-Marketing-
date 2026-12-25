// The client approves the film and the address that really run: a film
// nobody else can watch is never switched on, and a changed film or
// address is approved again.
import { describe, expect, it } from "vitest";
import { StartRefused } from "@payroll/marketing-worker-service";
import { adsMaker } from "../src/ads-maker";
import { zernioCampaignPort, type ZernioPortDeps }
  from "../src/ads-zernio-port";
import { filmLookup } from "../src/youtube-film";

const FILM = "https://youtu.be/dQw4w9WgXcQ";
const ID = "dQw4w9WgXcQ";
const SITE = "https://bakery.example/menu";
const form = { order: "o1", client: "c", goal: "visits", platforms: [],
  languages: ["english"], emirates: ["dubai"], savedAt: "2026-12-01",
  adBudget: { monthlyAed: 3000, paidTo: "platforms" },
  accounts: { "youtube-film": FILM, "youtube-site": SITE } } as never;

describe("what YouTube says of a film", () => {
  const said = (status: number, body: unknown = null) =>
    filmLookup(async () => ({ status, body }))(ID);
  it("is its title, gone, or not known", async () => {
    expect(await said(200, { title: "Our bakery" }))
      .toEqual({ title: "Our bakery" });
    for (const s of [401, 403, 404]) expect(await said(s)).toBe("gone");
    expect(await said(503)).toBe("unknown");
    expect(await filmLookup(async () => { throw new Error("down"); })(ID))
      .toBe("unknown");
  });
});

describe("the ad the client is shown", () => {
  const make = (film: "gone" | { title: string }) => adsMaker({
    ask: async () => JSON.stringify({ ads: [{ platform: "youtube",
      en: "Fresh bread", ar: "" }] }),
    brief: async () => ({ business: "B", sector: "food", goals: [],
      tone: "plain" }) as never,
    form: async () => form, film: async () => film });
  const plan = { id: "p", platforms: [{ platform: "youtube" }] } as never;
  it("carries the film's link and title and the address", async () => {
    const [c] = await make({ title: "Our bakery" })("c", "o1", plan);
    expect(c).toMatchObject({ film: FILM, filmTitle: "Our bakery",
      site: SITE });
  });
  it("is not made for a film nobody else can watch", async () => {
    await expect(make("gone")("c", "o1", plan)).rejects.toThrow(FILM);
  });
});

const built = (m: unknown) => (m as { built: never }).built;

describe("the film at the switch-on", () => {
  it("is looked at again, and a gone one is not started", async () => {
    let gone = false;
    const posted: string[] = [];
    const kept = new Map<string, unknown>();
    const d = { key: "k", today: () => "2026-12-07", ms: () => 0,
      wait: async () => undefined, records: {
        get: async (c: string, k: string) => kept.get(`${c}/${k}`),
        put: async (c: string, k: string, v: unknown) => {
          kept.set(`${c}/${k}`, v); } },
      http: async (r: { method: string; url: string }) => {
        if (r.method === "GET") return { status: 200, body: { data: [],
          pagination: { hasMore: false } } };
        posted.push(r.url);
        return { status: 202, body: { id: "j", status: "succeeded",
          result: { platformCampaignId: "camp" }, errors: [] } };
      },
      film: async () => gone ? "gone" : { title: "t" },
      form: async () => form,
      account: async () => ({ currency: "AED", timeZone: "Asia/Dubai" }),
      address: async () => "https://files.example/logo",
      business: async () => ({ name: "Demo Bakery" }),
    } as never as ZernioPortDeps;
    const port = zernioCampaignPort(d, "youtube");
    const made = await port.build("c", "o1", { platform: "youtube",
      accountRef: "1", adAccountId: "a", startDate: "2026-12-07",
      days: 30, dailyAed: 19, totalAed: 570,
      bid: { aed: 1, why: "w" } } as never, [{ id: "cr",
      platform: "youtube", text: { en: "Fresh", ar: "" }, film: FILM,
      site: SITE, media: { kind: "image", file: "logo" } }] as never);
    expect(made).toMatchObject({ ok: true });
    gone = true;
    posted.length = 0;
    const started = port.start("c", "o1", built(made),
      { how: "client-signed-in", totalAed: 570 } as never, "i");
    await expect(started).rejects.toBeInstanceOf(StartRefused);
    await expect(port.start("c", "o1", built(made),
      { how: "client-signed-in", totalAed: 570 } as never, "i"))
      .rejects.toMatchObject({ mend: "film", link: FILM });
    expect(posted).toEqual([]);
  });
});
