// The client's own picture or film, on the real web routes: asked for,
// sent, finished for the ads, recorded in the intake, refused before
// payment when missing, and found by the maker of the ads.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { adsFormGate } from
  "../../../packages/host-prod/src/ads-checkout";
import { adsFormStore } from "../../../packages/host-prod/src/ads-form";
import { adsMaker } from "../../../packages/host-prod/src/ads-maker";
import { clientAssets } from
  "../../../packages/host-prod/src/ads-assets";
import { freshDb, host } from "../../../packages/host-prod/tests/kit";
import { giveWebsite } from
  "../../../packages/host-prod/tests/ads-files-kit";
import { marketingAdsFormFields } from "@payroll/contract";
import { CLIENT, jobWorld } from "./job-world";

const s = vi.hoisted(() => ({ kit: null as any, seat: null as any }));
vi.mock("../src/server/host", async (o) => {
  const real = await o<typeof import("../src/server/host")>();
  return { ...real, kit: async () => s.kit ?? real.kit() }; });
vi.mock("../src/server/seat", async (o) => ({
  ...await o<object>(), currentSeat: async () => s.seat }));

let w: Awaited<ReturnType<typeof jobWorld>>;
let h: any;
beforeAll(async () => {
  w = await jobWorld(); s.kit = w.kit; s.seat = w.owner;
  const base = await host(await freshDb());
  Object.assign(base.config.vendors.zernio, { on: true, live: true,
    keySecret: "k" });
  vi.spyOn(base.vault, "open").mockResolvedValue("test-key" as never);
  h = { ...base, ports: { ...base.ports, store: w.kit.ports.store,
    files: w.kit.ports.files } };
}, 120_000);
afterAll(async () => { await w?.kit.close(); await h?.close(); });

const made = (name: string, size: string, ...args: string[]) => {
  const out = join(mkdtempSync(join(tmpdir(), "m-")), name);
  execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    `color=c=red:s=${size}:d=6`, ...args, out]);
  return new Uint8Array(readFileSync(out));
};
const json = (url: string, body: object) => new NextRequest(
  `http://x${url}`, { method: "POST", body: JSON.stringify(body),
    headers: { "content-type": "application/json" } });

async function upload(name: string, bytes: Uint8Array,
  platforms: string[], use = "ad-media") {
  const a = await (await (await import("../src/app/client/upload/route"))
    .POST(json("/client/upload", { name, size: bytes.length }))).json();
  if (!a.ok) return a;
  await (await import("../src/app/client/upload/[token]/route")).PUT(
    new NextRequest(`http://x${a.url}`, { method: "PUT",
      body: bytes as unknown as BodyInit }),
    { params: Promise.resolve({ token: a.url.split("/").pop()! }) });
  return (await (await import("../src/app/client/upload/finish/route"))
    .POST(json("/client/upload/finish", { upload: a.upload,
      use, platforms }))).json();
}

const form = () => {
  const f = new FormData();
  for (const [k, v] of [["platform", "meta"], ["platform", "tiktok"],
    ["meta-page", "yes"], ["tiktok-identity", "yes"],
    ["goal", "awareness"], ["emirate", "dubai"], ["language", "english"],
    ["budget", "12000"], ["tier", "start"]] as const) f.append(k, v);
  return marketingAdsFormFields(f);
};
const order = { id: "o-media", service: "paid-social" };
const ready = () => adsFormGate(h).readyToPay(CLIENT, order);
const found = async (p: string) =>
  (await clientAssets(h).media(CLIENT, p))?.kind;

describe("the ad's own file, end to end", () => {
  it("is refused at the till until each platform has one", async () => {
    await adsFormStore(h.db, h.time.iso).save(CLIENT, order.id, form());
    expect(await ready()).toContain("website");
    await giveWebsite(h, CLIENT);
    expect(await ready()).toMatch(/Meta.*TikTok|TikTok.*Meta/);
    const still = await upload("a.png",
      made("a.png", "1080x1920", "-frames:v", "1"), ["meta", "tiktok"]);
    expect(still).toMatchObject({ ok: true });
    expect(still.unfit.join(" ")).toMatch(/TikTok.*film/);
    expect(await ready()).toMatch(/TikTok/);
    expect(await ready()).not.toMatch(/Meta/);
    const film = await upload("b.mp4",
      made("b.mp4", "1080x1920", "-pix_fmt", "yuv420p"), ["tiktok"]);
    expect(film).toMatchObject({ ok: true, unfit: [] });
    const open = form() as Record<string, unknown>;
    await adsFormStore(h.db, h.time.iso).save(CLIENT, order.id,
      { ...open, tier: null });
    expect(await ready()).toContain("Choose your package");
    await adsFormStore(h.db, h.time.iso).save(CLIENT, order.id, open);
    expect(await ready()).toBeUndefined();
    const kept = await h.ports.store.get(CLIENT, "intake", CLIENT);
    expect(kept.record.files.filter((f: any) => f.purpose === "ad-media"))
      .toHaveLength(2);
  }, 200_000);

  it("reaches the ads the maker writes", async () => {
    expect(await found("meta")).toBe("video");
    expect(await found("tiktok")).toBe("video");
    expect(await found("reddit")).toBe("image");
    const make = adsMaker({ media: clientAssets(h).media,
      brief: async () => ({ business: "Kestrel", sector: "bakery",
        goals: "visits", tone: "warm" }) as never,
      form: async (o) => adsFormStore(h.db, h.time.iso).read(o),
      ask: async () => JSON.stringify({ ads: ["meta", "tiktok"].map(
        (platform) => ({ platform, en: "Warm bread today", ar: "" })) }) });
    const ads = await make(CLIENT, order.id, { platforms: [
      { platform: "meta" }, { platform: "tiktok" }] } as never, undefined);
    expect(ads.map((a) => a.media?.kind)).toEqual(["video", "video"]);
  });

  it("keeps a logo as a logo: YouTube's, and no other platform's",
    async () => {
      expect(await found("youtube")).toBeUndefined();
      const logo = await upload("logo.png",
        made("logo.png", "512x512", "-frames:v", "1"),
        ["meta", "youtube"], "ad-logo");
      expect(logo).toMatchObject({ ok: true, unfit: [] });
      expect(await found("youtube")).toBe("image");
      // the newest file is the logo: Meta keeps the film all the same
      expect(await found("meta")).toBe("video");
    }, 100_000);

  it("takes the film behind a link on its own road, a film alone",
    async () => {
      const still = await upload("c.png",
        made("c.png", "512x512", "-frames:v", "1"), ["youtube"], "ad-film");
      expect(still).toMatchObject({ ok: false });
      expect(still.why).toContain("MP4");
      const film = await upload("yt.mp4", made("yt.mp4", "1280x720",
        "-pix_fmt", "yuv420p"), ["meta", "youtube"], "ad-film");
      expect(film).toMatchObject({ ok: true, unfit: [] });
      expect(await clientAssets(h).film(CLIENT)).toBe(film.ref);
      // it is not one of the pictures and films the platforms run
      expect((await clientAssets(h).files(CLIENT)).map((f) => f.ref))
        .not.toContain(film.ref);
    }, 100_000);

  it("refuses a type no ad takes", async () => {
    const r = await upload("a.gif",
      made("a.gif", "108x192", "-frames:v", "1"), ["meta"]);
    expect(r).toMatchObject({ ok: false });
    expect(r.why).toMatch(/JPEG|PNG|MP4/);
  });
});
