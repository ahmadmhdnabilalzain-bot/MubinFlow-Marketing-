// REVIEW: the ad's file on the real upload routes for each platform that
// needs one, a file gone between form and payment, and a website the ad
// would link to, all before payment.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { adsFormGate } from
  "../../../packages/host-prod/src/ads-checkout";
import { adsFormStore } from "../../../packages/host-prod/src/ads-form";
import { clientAssets } from
  "../../../packages/host-prod/src/ads-assets";
import { freshDb, host } from "../../../packages/host-prod/tests/kit";
import { joinReplyDoors }
  from "../../../packages/host-prod/tests/reply-doors-kit";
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
  // this server can read the comments it sells answers to
  await joinReplyDoors(h);
}, 120_000);
afterAll(async () => { await w?.kit.close(); await h?.close(); });

const made = (name: string, size: string, seconds: number,
  ...args: string[]) => {
  const out = join(mkdtempSync(join(tmpdir(), "m-")), name);
  execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    `color=c=red:s=${size}:d=${seconds}`, ...args, out]);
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

const UUID = "0f8fad5b-d9cb-469f-a165-70867728950e";
const still = (n: string, s: string) => made(n, s, 1, "-frames:v", "1");
const film = (n: string, s: string, sec = 6) =>
  made(n, s, sec, "-pix_fmt", "yuv420p");
const TALL = "720x1280", WIDE = "1280x720";

/** Each platform that needs a file: files it refuses, then one it takes.
 * The list runs in this order, so no earlier file fits a later one. */
const ROAD = [
  { p: "tiktok", wrong: [["w.png", () => still("w.png", TALL)],
    ["w.mp4", () => film("w.mp4", WIDE)],
    ["s.mp4", () => film("s.mp4", TALL, 2)]],
  right: ["t.mp4", () => film("t.mp4", TALL)] },
  { p: "snapchat", wrong: [["w2.png", () => still("w2.png", WIDE)]],
    right: ["n.png", () => still("n.png", TALL)] },
  { p: "linkedin", wrong: [["w.mov", () => film("w.mov", WIDE)]],
    right: ["l.png", () => still("l.png", "1200x628")] },
  { p: "reddit", wrong: [["w3.mp4", () => film("w3.mp4", WIDE)]],
    right: ["r.png", () => still("r.png", "1200x630")] },
  { p: "meta", wrong: [["g.gif", () => still("g.gif", "108x192")]],
    right: ["m.png", () => still("m.png", "1080x1080")] },
] as const;

async function newClientWorld(platform: string, website?: string,
  goal = "awareness", own: [string, string][] = []) {
  const f = new FormData();
  for (const [k, v] of [["platform", platform], ...own, ["meta-page", "yes"],
    ["tiktok-identity", "yes"], ["snapchat-profile", UUID],
    ["linkedin-page", "107655573"], ["linkedin-admin", "yes"],
    ["reddit-pixel", "yes"], ["reddit-profile", "yes"], ["x-payment", "yes"],
    ["goal", goal], ["emirate", "dubai"], ["language", "english"],
    ["budget", "9000"], ["tier", ""]] as const) f.append(k, v);
  const saved = await adsFormStore(h.db, h.time.iso).save(CLIENT,
    `o-${platform}-${goal}`, marketingAdsFormFields(f));
  expect(saved).toMatchObject({ ok: true });
  await setWebsite(website);
  return () => adsFormGate(h).readyToPay(CLIENT,
    { id: `o-${platform}-${goal}`, service: "paid-social" });
}

async function setWebsite(website: string | undefined) {
  await h.ports.store.transaction(CLIENT, async (tx: any) => {
    const held = await tx.get(CLIENT, "intake", CLIENT);
    const base = held.ok ? held.record : { client: CLIENT, files: [],
      socialLinks: [], notesData: "", submittedAt: h.time.iso() };
    const { website: _old, ...rest } = base;
    const next = website ? { ...rest, website } : rest;
    return held.ok ? tx.replace(CLIENT, "intake", next, held.version)
      : tx.create(CLIENT, "intake", next);
  });
}

const SITE = "https://bakery.example";
const intake = async () =>
  (await h.ports.store.get(CLIENT, "intake", CLIENT)).record;
const clear = async () => {
  for (const f of (await intake()).files) {
    await h.ports.files.remove(CLIENT, f.ref);
  }
};

describe("each platform's file, on the real routes", () => {
  it.each(ROAD)("$p: none, wrong, right, then removed", async (r) => {
    const ready = await newClientWorld(r.p, SITE);
    await clear();
    expect(await ready(), "no file").toContain("needs");
    for (const [name, bytes] of r.wrong) {
      await upload(name, bytes(), [r.p]);
      expect(await ready(), name).toContain("needs");
    }
    const [name, bytes] = r.right;
    expect(await upload(name, bytes(), [r.p])).toMatchObject({ ok: true });
    expect(await ready()).toBeUndefined();
    expect(await clientAssets(h).media(CLIENT, r.p)).toBeDefined();
    const files = (await intake()).files;
    expect(files.filter((x: any) => x.purpose !== "ad-media")).toEqual([]);
    await clear();
    expect(await ready(), "removed").toContain("needs");
    expect(await clientAssets(h).media(CLIENT, r.p)).toBeUndefined();
  }, 200_000);
});

describe("a website the ad would link to", () => {
  it.each([["meta", "awareness"], ["reddit", "awareness"],
    ["linkedin", "visits"], ["snapchat", "followers"],
    ["x", "visits"]])(
    "%s %s is not paid for without one", async (p, goal) => {
      const ready = await newClientWorld(p, undefined, goal);
      expect(await ready()).toContain("website");
      await setWebsite(SITE);
      expect(String(await ready())).not.toContain("website");
    });
});

const YOUTUBE: [string, string][] = [
  ["youtube-film", "https://youtu.be/dQw4w9WgXcQ"],
  ["youtube-own", "yes"], ["youtube-site", SITE]];

describe("YouTube at the same till", () => {
  it("takes the form's own address and refuses a removed logo",
    async () => {
      const ready = await newClientWorld("youtube", undefined, "visits",
        YOUTUBE);
      await clear();
      expect(await ready(), "no logo").toContain("needs");
      expect(await upload("y.png", still("y.png", "256x256"), ["youtube"],
        "ad-logo")).toMatchObject({ ok: true });
      // the address a click opens is on the form, not the profile
      expect(await ready()).toBeUndefined();
      await clear();
      expect(await ready(), "removed").toContain("needs");
    }, 200_000);
});
