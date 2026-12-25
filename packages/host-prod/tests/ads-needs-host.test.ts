// A client never pays for what we cannot start: the till refuses a
// platform whose connection is off on our side or has no ad file, and the
// writer's record holds the ids the client typed.
import { describe, expect, it, vi } from "vitest";
import { adsBuildable, adsFormGate } from "../src/ads-checkout";
import { adsFormStore } from "../src/ads-form";
import { pgRecords } from "../src/kv";
import { giveAdFiles, giveWebsite } from "./ads-files-kit";
import { CLIENT, freshDb, host } from "./kit";

const UUID = "0f8fad5b-d9cb-469f-a165-70867728950e";
const fields = (platforms: string[]) => ({
  platforms: platforms.map((platform) => ({ platform, adAccount: null })),
  goal: "visits", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 9000, tier: null,
  accounts: { "snapchat-profile": UUID, "linkedin-page": "107655573",
    "linkedin-admin": "yes", "meta-page": "yes",
    "tiktok-identity": "yes", "x-payment": "yes" } });
const ORDER = { id: "o-1", service: "paid-social" };

async function world(zernio: boolean) {
  const h = await host(await freshDb());
  const z = h.config.vendors.zernio as { on: boolean; live: boolean;
    keySecret?: string };
  z.on = zernio; z.live = zernio; z.keySecret = "k";
  vi.spyOn(h.vault, "open").mockResolvedValue("test-key" as never);
  return { h, forms: adsFormStore(h.db, h.time.iso) };
}

describe("the writer's record", () => {
  it("holds the ids typed on the form, for its own order", async () => {
    const { h, forms } = await world(true);
    expect((await forms.save(CLIENT, "o-1",
      fields(["snapchat", "linkedin"]))).ok).toBe(true);
    expect(await pgRecords(h.db, h.time.iso).get("ads-identity",
      `${CLIENT}/o-1`)).toEqual({ snapchat: UUID, linkedin: "107655573" });
  });
});

describe("the till and our connections", () => {
  it("takes money only for what can be built now", async () => {
    const { h, forms } = await world(true);
    await forms.save(CLIENT, "o-1", fields(["snapchat"]));
    await giveWebsite(h, CLIENT);
    expect(await adsFormGate(h).readyToPay(CLIENT, ORDER))
      .toContain("Snapchat needs an upright 9:16");
    await giveAdFiles(h, CLIENT);
    expect(await adsFormGate(h).readyToPay(CLIENT, ORDER))
      .toBeUndefined();
  });
  it("refuses with the Zernio connector off", async () => {
    for (const p of ["meta", "tiktok", "snapchat", "linkedin", "x"]) {
      const { h, forms } = await world(false);
      await forms.save(CLIENT, "o-1", fields([p]));
      expect(await adsFormGate(h).readyToPay(CLIENT, ORDER), p)
        .toContain("not available");
    }
  });
  it("refuses Google with its connector off, others staying", async () => {
    const { h, forms } = await world(true);
    expect([...await adsBuildable(h)].sort()).toEqual(["linkedin", "meta",
      "reddit", "snapchat", "tiktok", "x"]);
    await forms.save(CLIENT, "o-1", fields(["meta", "google"]));
    expect(await adsFormGate(h).readyToPay(CLIENT, ORDER))
      .toBe("Google: not available yet. Untick it to go on");
  });
  it("refuses a saved form that lacks an answer now asked", async () => {
    const { h, forms } = await world(true);
    await forms.save(CLIENT, "o-1", fields(["snapchat"]));
    const old = (await forms.read("o-1"))!;
    delete (old as { accounts?: unknown }).accounts;
    await h.db.query("update host_kv set value = $1 where area = 'ads-form'",
      [JSON.stringify(old)]);
    expect(await adsFormGate(h).readyToPay(CLIENT, ORDER))
      .toContain("Public Profile ID");
  });
});

const record = { goal: "awareness", emirates: ["dubai"],
  languages: ["english"], platforms: [],
  adBudget: { monthlyAed: 3000, paidTo: "platforms" } } as never;
const snap = async (shape: object | undefined, kind = "image") => partsOf({
  business: async () => ({ name: "Demo Bakery" }),
  address: async () => "https://files.example/a",
  shape: async () => shape } as unknown as ZernioPortDeps, CLIENT, "o-1",
record, { id: "c", platform: "snapchat", text: { en: "Fresh", ar: "" },
  media: { kind, file: "f" } } as never);
