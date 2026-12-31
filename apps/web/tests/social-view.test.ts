// The client's side of a content order over a real host (LEDGER 4re,
// 4ry): the job queues its previews, the client sees them in the
// thread, opens the post, approves or asks one change; the delivered
// package is theirs alone. Planted faults: another client, a member,
// a post not waiting.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { paymentRecord } from "@payroll/marketing-signup";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  confirmSocialBrief, fileRecords, markSocialPaid, openSocialOrder,
  recordsPorts, socialTick,
} from "../src/server/social-test-kit";
import { seatOfAccess } from "../src/server/api-tokens";
import { handleApi } from "../src/server/api-v1";
import { GET as download } from
  "../src/app/client/messages/download/[job]/[version]/route";
import { scriptedCode } from "../src/server/auth";
import { threadOf, zipOf } from "../src/server/data/mine-thread";
import {
  actOn, pictureOf, pieceOf, socialDelivery,
} from "../src/server/social-view";
import { keepZip } from "@payroll/marketing-worker-service";
import type { Seat } from "../src/server/seat";
import { CLIENT, jobWorld } from "./job-world";
import { asSold } from "./social-sold";

// the route's seat is the one the test names in a header (the bearer
// and cookie lookup itself is tested with the API)
const seats = new Map<string, unknown>();
vi.mock("../src/server/api-v1", async (orig) => ({
  ...(await orig<typeof import("../src/server/api-v1")>()),
  seatOfRequest: async (r: Request) => seats.get(
    r.headers.get("x-seat") ?? "") ?? null }));

process.env["MARKETING_AUTH"] = "scripted";
const folder = mkdtempSync(path.join(tmpdir(), "svc-"));
process.env["MARKETING_SERVICE_FOLDER"] = folder;
process.env["MARKETING_ZIPS_DIR"] = path.join(folder, "zips");
const ORDER = "o1", OLIVE = "olive-cafe", MAIL = "boss@olive.example";
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W, olive: Seat, tick: (at: string) => Promise<unknown>;
const png = Buffer.from("89504e470d0a1a0a", "hex");
const piece = (id: string) => ({ id, kind: "post" as const,
  platform: "instagram", day: "2026-12-28", files: [`${id}.png`],
  standIn: false, caption: { en: `Bread ${id}`, ar: `خبز ${id}` } });

beforeAll(async () => {
  w = await jobWorld();
  const s = w.kit.ports.store, at = new Date().toISOString();
  await s.create("operator-own", "client-number", { client: "operator-own",
    n: 13, owner: OLIVE, at });
  await s.create(OLIVE, "client-file", { client: OLIVE, number: "C-0013",
    strict: true, createdAt: at });
  await s.create(OLIVE, "signup-account", { client: OLIVE,
    business: "Olive Cafe", email: MAIL, mobile: "+971500000002",
    createdAt: at });
  const open = (p: string, b: unknown) => handleApi(new Request(
    `http://x/marketing/api/v1${p}`, { method: "POST", headers: {
      "content-type": "application/json", "x-forwarded-for": "10.3.0.1" },
    body: JSON.stringify(b) }), p.split("/").filter(Boolean));
  await open("/auth/code", { email: MAIL });
  const t = await (await open("/auth/token", { email: MAIL, device: "p",
    code: scriptedCode(MAIL)! })).json() as { accessToken: string };
  olive = (await seatOfAccess(t.accessToken))!.seat;
  const rec = fileRecords(path.join(folder, "service"));
  await openSocialOrder(rec, { client: CLIENT, order: ORDER,
    business: "Kestrel Bakery", count: 2, regulated: false,
      perPeriod: { static: 2, carousel: 0, motion: 0, cinematic: 0 } });
  await confirmSocialBrief(rec, CLIENT, ORDER, { business: "K",
    sector: "food", goals: "orders", tone: "warm", days: [] });
  await markSocialPaid(rec, CLIENT, ORDER, paymentRecord(ORDER,
    { id: "evt_1", amountFils: 90000 }, at));
  const dir = path.join(folder, "pieces", CLIENT, ORDER);
  mkdirSync(dir, { recursive: true });
  for (const id of ["p1", "p2"]) writeFileSync(path.join(dir,
    `${id}.png`), png);
  const ports = recordsPorts(rec, {
    makeSet: async (_c, _o, n) => ({ ok: true, pieces: ["p1", "p2"]
      .slice(0, n).map(piece) }),
    senior: async () => ({ ok: true }), repair: async (_c, _o, p) => p,
    revise: async (_c, _o, p) => p,
    deliver: async () => {
      const bytes = Buffer.from("PK-social");
      return { ok: true, ref: keepZip(CLIENT, bytes), bytes: bytes.length,
        sha256: createHash("sha256").update(bytes).digest("hex") };
    } });
  tick = socialTick(rec, asSold(ports, 2), CLIENT);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

describe("the client sees the order's posts", () => {
  it("the previews are in the thread, with a link and unread", async () => {
    await tick(new Date().toISOString());
    const r = await threadOf(w.owner, CLIENT);
    const t = r.ok ? r.value : null!;
    const pieces = t.entries.filter((e) => e.kind === "piece");
    // 4wm: the whole month is one preview, with its link and unread
    expect(pieces).toHaveLength(1);
    expect(pieces[0]!.text.en).toMatch(/Your month is ready: 2 posts/);
    expect(pieces.every((e) => e.link === "/client/month/o1"
      && e.unread)).toBe(true);
    // 4wa: a held line is English in both languages until the gate runs
    expect(pieces[0]!.text.ar).toBe(pieces[0]!.text.en);
    expect(t.entries.some((e) => e.kind === "notice")).toBe(true);
  });
  it("only the order's own client can open a post or its picture",
    async () => {
      expect((await pieceOf(w.owner, CLIENT, ORDER, "p1")).ok).toBe(true);
      expect((await pieceOf(olive, CLIENT, ORDER, "p1")).ok).toBe(false);
      expect((await pieceOf(olive, OLIVE, ORDER, "p1")).ok).toBe(false);
      expect((await pictureOf(w.owner, CLIENT, ORDER, "p1")).ok).toBe(true);
      expect((await pictureOf(olive, CLIENT, ORDER, "p1")).ok).toBe(false);
      expect((await pictureOf(w.owner, CLIENT, ORDER, "../p1")).ok)
        .toBe(false);
    });
});

describe("approve and ask a change", () => {
  it("planted: a member, another client or a made-up post cannot act",
    async () => {
      const ok = { kind: "approve" } as const;
      expect((await actOn(w.member, CLIENT, ORDER, "p1", ok)).ok)
        .toBe(false);
      expect((await actOn(olive, CLIENT, ORDER, "p1", ok)).ok).toBe(false);
      expect((await actOn(w.owner, CLIENT, ORDER, "p9", ok)).ok)
        .toBe(false);
      expect((await actOn(w.owner, CLIENT, ORDER, "p1", { kind: "comment",
        text: "  " })).ok).toBe(false);
    });
  it("the owner's acts reach the job; delivery is theirs alone",
    async () => {
      expect((await actOn(w.owner, CLIENT, ORDER, "p1", { kind: "approve" }))
        .ok).toBe(true);
      expect((await actOn(w.owner, CLIENT, ORDER, "p2", { kind: "approve" }))
        .ok).toBe(true);
      await tick(new Date().toISOString());
      await tick(new Date().toISOString());
      const r = await threadOf(w.owner, CLIENT);
      const d = r.ok ? r.value.entries.find((e) => e.kind === "delivery")
        : undefined;
      expect(d?.download).toMatchObject({ job: ORDER, version: 1,
        of: "files", url: `/client/messages/download/${ORDER}/1` });
      expect((await zipOf(w.owner, CLIENT, ORDER, 1)).ok).toBe(true);
      expect((await zipOf(olive, CLIENT, ORDER, 1)).ok).toBe(false);
      expect((await zipOf(olive, OLIVE, ORDER, 1)).ok).toBe(false);
      // a post already approved is not waiting any more
      expect((await actOn(w.owner, CLIENT, ORDER, "p1", { kind: "approve" }))
        .ok).toBe(false);
    });
});

describe("the download route serves the social order's own zip", () => {
  const call = (job: string, seat?: string) => download(new Request(
    `http://x/client/messages/download/${job}/1`, { headers: seat
      ? { "x-seat": seat } : {} }), { params: Promise.resolve({ job,
    version: "1" }) });
  it("the order's owner gets the kept bytes; nobody else does",
    async () => {
      seats.set("owner", w.owner); seats.set("olive", olive);
      const r = await call(ORDER, "owner");
      expect(r.status).toBe(200);
      expect(r.headers.get("content-type")).toBe("application/zip");
      expect(Buffer.from(await r.arrayBuffer()).toString())
        .toBe("PK-social");
      expect((await call(ORDER)).status).toBe(401);
      expect((await call(ORDER, "olive")).status).toBe(404);
      expect((await call("o2", "owner")).status).toBe(404);
    });
  it("SOC-13 planted: two orders of one client each get their own "
    + "zip, and an order with no delivery gets none", async () => {
    const other = Buffer.from("PK-other-order");
    const rec = fileRecords(path.join(folder, "service"));
    await rec.put("social-delivery", `${CLIENT}/o2`, { client: CLIENT,
      order: "o2", name: "o2-content.zip", ref: keepZip(CLIENT, other),
      sha256: createHash("sha256").update(other).digest("hex"),
      bytes: other.length, at: new Date().toISOString() });
    // its posts approved by the client, and paid (4kv)
    await rec.put("social-order", `${CLIENT}/o2`, { pieces: [{ id: "q1",
      status: "approved", approvedBy: "client" }] });
    await rec.put("social-facts", `${CLIENT}/o2`, { paid: true });
    const a = await call(ORDER, "owner"), b = await call("o2", "owner");
    expect(Buffer.from(await a.arrayBuffer()).toString())
      .toBe("PK-social");
    expect(Buffer.from(await b.arrayBuffer()).toString())
      .toBe("PK-other-order");
    expect(b.headers.get("content-disposition")).toContain("o2-content");
    expect((await call("o3", "owner")).status).toBe(404);
    // the other client cannot reach either one by the order's name
    expect((await call("o2", "olive")).status).toBe(404);
  });
  it("a logo order's zip is read from the logo-delivery area, and "
    + "an old social-delivery row of a logo order still reads", async () => {
    const kit = Buffer.from("PK-logo-kit");
    const old = Buffer.from("PK-old-logo-kit");
    const rec = fileRecords(path.join(folder, "service"));
    const row = (b: Buffer, name: string) => ({ client: CLIENT,
      name, ref: keepZip(CLIENT, b), bytes: b.length,
      sha256: createHash("sha256").update(b).digest("hex"),
      at: new Date().toISOString() });
    await rec.put("logo-delivery", `${CLIENT}/L1`,
      { order: "L1", ...row(kit, "logo-kit.zip") });
    await rec.put("social-delivery", `${CLIENT}/L0`,
      { order: "L0", ...row(old, "logo-kit.zip") });
    // the client's own pick and the payment are on record (4kv)
    for (const o of ["L1", "L0"]) {
      await rec.put("logo-order-events", `${CLIENT}/${o}`,
        [{ kind: "paid" }, { kind: "picked", concept: "c1-1" }]);
    }
    const a = await call("L1", "owner"), b = await call("L0", "owner");
    expect(Buffer.from(await a.arrayBuffer()).toString())
      .toBe("PK-logo-kit");
    expect(Buffer.from(await b.arrayBuffer()).toString())
      .toBe("PK-old-logo-kit");
    expect((await call("L1", "olive")).status).toBe(404);
  });
  it("planted: a zip that no longer matches its record is refused",
    async () => {
      const d = await socialDelivery(CLIENT, ORDER);
      writeFileSync(path.join(process.env["MARKETING_ZIPS_DIR"]!, CLIENT,
        `${d!.sha256}.zip`), "tampered");
      expect((await call(ORDER, "owner")).status).toBe(404);
    });
});
