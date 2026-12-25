// A client never pays for what we cannot start: the till refuses a
// platform whose connection is off on our side, the writer's record
// holds the ids the client typed, and Snapchat takes only a tall file.
import { describe, expect, it, vi } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { adsBuildable, adsFormGate } from "../src/ads-checkout";
import { fileShape } from "../src/ads-shape";
import { adsFormStore } from "../src/ads-form";
import { partsOf } from "../src/ads-zernio-parts";
import type { ZernioPortDeps } from "../src/ads-zernio-port";
import { pgRecords } from "../src/kv";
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

describe("Snapchat's file", () => {
  it("must be 9 by 16", async () => {
    expect((await snap({ width: 1080, height: 1920, bytes: 1000 })).parts)
      .toBeTruthy();
    for (const bad of [{ width: 1920, height: 1080, bytes: 1 },
      { width: 1080, height: 1350, bytes: 1 }]) {
      expect(await snap(bad)).toMatchObject({ mend: "media",
        why: expect.stringContaining("9:16") });
    }
  });
  it("an unread shape or a picture over 5 MB is held", async () => {
    expect((await snap(undefined)).parts).toBeUndefined();
    const big = { width: 1080, height: 1920, bytes: 6 * 1024 * 1024 };
    expect((await snap(big)).parts).toBeUndefined();
    expect((await snap(big, "video")).parts).toBeTruthy();
  });
});

describe("the shape read from the client's own stored file", () => {
  it("measures a real picture kept in the files", async () => {
    const { h } = await world(true);
    const file = path.join(mkdtempSync(path.join(tmpdir(), "s-")), "a.png");
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
      "color=c=red:s=1080x1920", "-frames:v", "1", file]);
    const put = await h.ports.files.put(CLIENT, { purpose: "other",
      extension: "png", bytes: new Uint8Array(readFileSync(file)) });
    if (!put.ok) throw new Error(put.message);
    expect(await fileShape(h)(CLIENT, put.ref)).toMatchObject({
      width: 1080, height: 1920 });
    expect(await fileShape(h)(CLIENT, "no/such/file.png")).toBeUndefined();
  });
});

describe("a Snapchat file already given", () => {
  const give = async (size: string) => {
    const { h, forms } = await world(true);
    const file = path.join(mkdtempSync(path.join(tmpdir(), "s-")), "a.png");
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
      `color=c=red:s=${size}`, "-frames:v", "1", file]);
    const put = await h.ports.files.put(CLIENT, { purpose: "media",
      extension: "png", bytes: new Uint8Array(readFileSync(file)) });
    if (!put.ok) throw new Error(put.message);
    vi.spyOn(h.ports.store, "get").mockImplementation((async (_c: string,
      kind: string) => kind === "intake" ? { ok: true,
      record: { files: [{ ref: put.ref }] } }
      : { ok: false }) as never);
    await forms.save(CLIENT, "o-1", fields(["snapchat"]));
    return adsFormGate(h).readyToPay(CLIENT, ORDER);
  };
  it("is checked before payment", async () => {
    expect(await give("1920x1080")).toMatch(/9:16.*untick Snapchat/);
    expect(await give("1080x1920")).toBeUndefined();
  });
});
