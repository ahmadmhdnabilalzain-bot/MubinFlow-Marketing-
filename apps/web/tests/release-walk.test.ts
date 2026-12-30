// LEDGER 4kv, one stand-in content order walked through the real job
// from first preview to delivery, comparing the bytes a client gets at
// each step: marked, marked, clean.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { paymentRecord } from "@payroll/marketing-signup";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  confirmSocialBrief, fileRecords, markSocialPaid, openSocialOrder,
  recordsPorts, socialTick,
} from "../src/server/social-test-kit";
import { GET as picture } from
  "../src/app/client/messages/piece/[order]/[piece]/route";
import { zipOf } from "../src/server/data/mine-thread";
import { actOn } from "../src/server/social-view";
import { keepZip } from "@payroll/marketing-worker-service";
import { readMark } from "../../../tools/lib/watermark.mjs";
import { CLIENT, jobWorld } from "./job-world";
import { asSold } from "./social-sold";

const seats = new Map<string, unknown>();
vi.mock("../src/server/api-v1", async (orig) => ({
  ...(await orig<typeof import("../src/server/api-v1")>()),
  seatOfRequest: async () => seats.get("now") ?? null }));

const folder = mkdtempSync(path.join(tmpdir(), "walk-"));
process.env["MARKETING_SERVICE_FOLDER"] = folder;
process.env["MARKETING_ZIPS_DIR"] = path.join(folder, "zips");
const ORDER = "walk1";
const original = readFileSync(path.join(import.meta.dirname, "..", "..",
  "..", "docs", "references", "owner-heroes", "owner-r1.jpg"));
const sha = (b: Uint8Array) => createHash("sha256").update(b)
  .digest("hex");
const zip = Buffer.from("PK-walk");
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W, tick: (at: string) => Promise<unknown>;

beforeAll(async () => {
  w = await jobWorld();
  seats.set("now", w.owner);
  const rec = fileRecords(path.join(folder, "service"));
  const at = new Date().toISOString();
  await openSocialOrder(rec, { client: CLIENT, order: ORDER,
    business: "Kestrel Bakery", count: 2, regulated: false,
      perPeriod: { static: 2, carousel: 0, motion: 0, cinematic: 0 } });
  await confirmSocialBrief(rec, CLIENT, ORDER, { business: "K",
    sector: "food", goals: "orders", tone: "warm", days: [] });
  await markSocialPaid(rec, CLIENT, ORDER, paymentRecord(ORDER,
    { id: "evt_walk", amountFils: 90000 }, at));
  const dir = path.join(folder, "pieces", CLIENT, ORDER);
  mkdirSync(dir, { recursive: true });
  for (const id of ["p1", "p2"]) writeFileSync(path.join(dir,
    `${id}.jpg`), original);
  const ports = recordsPorts(rec, {
    makeSet: async () => ({ ok: true, pieces: ["p1", "p2"].map((id) => ({
      id, kind: "post" as const, platform: "instagram",
      day: "2026-12-28", files: [`${id}.jpg`], standIn: false,
      caption: { en: `Bread ${id}`, ar: `خبز ${id}` } })) }),
    senior: async () => ({ ok: true }), repair: async (_c, _o, p) => p,
    revise: async (_c, _o, p) => p,
    deliver: async () => ({ ok: true, ref: keepZip(CLIENT, zip),
      bytes: zip.length, sha256: sha(zip) }) });
  tick = socialTick(rec, asSold(ports, 2), CLIENT);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

async function seen(piece: string) {
  const r = await picture(new Request(`http://x/p/${ORDER}/${piece}`),
    { params: Promise.resolve({ order: ORDER, piece }) });
  expect(r.status).toBe(200);
  const bytes = Buffer.from(await r.arrayBuffer());
  return { clean: sha(bytes) === sha(original),
    mark: await readMark(bytes) };
}
// the client's yes counts once the job has put it on record
const approve = async (p: string) => {
  expect((await actOn(w.owner, CLIENT, ORDER, p, { kind: "approve" }))
    .ok).toBe(true);
  await tick(new Date().toISOString());
};
const download = () => zipOf(w.owner, CLIENT, ORDER, 1);

describe("one order, first preview to delivery", () => {
  it("marked, marked, clean", async () => {
    await tick(new Date().toISOString());
    // step 1, first preview: paid, not yet approved
    for (const p of ["p1", "p2"]) {
      expect(await seen(p)).toEqual({ clean: false, mark: ORDER });
    }
    expect((await download()).ok).toBe(false);
    // step 2, one post approved: only that one is clean
    await approve("p1");
    expect(await seen("p1")).toEqual({ clean: true, mark: null });
    expect(await seen("p2")).toEqual({ clean: false, mark: ORDER });
    expect((await download()).ok).toBe(false);
    // step 3, all approved: delivery, the original bytes and the zip
    await approve("p2");
    await tick(new Date().toISOString());
    await tick(new Date().toISOString());
    expect(await seen("p2")).toEqual({ clean: true, mark: null });
    const got = await download();
    expect(got.ok && sha(got.value.bytes)).toBe(sha(zip));
  }, 120_000);
});
