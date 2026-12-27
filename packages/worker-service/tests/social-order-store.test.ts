// The social order's records (LEDGER 4re, 4qx, 4ry): the job, the
// payment call-back and the client's screen are three holders of the
// same files. A planted fault for each rule.
import { alarmStore } from "./social-alarm-store";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { fileRecords, memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import { socialOrderJobs } from "../src/social-order";
import {
  confirmSocialBrief, markSocialPaid, openSocialOrder, recordSocialAct,
  recordsPorts, socialPieces, socialPieceView,
} from "../src/social-order-store";
import type { JobPorts } from "../src/types";
import type { SocialPiece } from "../src/social-order-types";

const AT = "2026-12-21T08:00:00.000Z";
const piece = (id: string): SocialPiece => ({ id, kind: "post",
  platform: "instagram", day: "2026-12-28", files: [`${id}.png`],
  standIn: false, caption: { en: `Bread ${id}`, ar: `خبز ${id}` } });
const seams = () => ({
  makeSet: async (_c: string, _o: string, n: number) => ({ ok: true as const,
    pieces: Array.from({ length: n }, (_x, i) => piece(`p${i + 1}`)) }),
  senior: async () => ({ ok: true as const }),
  repair: async (_c: string, _o: string, p: SocialPiece) => p,
  revise: async (_c: string, _o: string, p: SocialPiece) => p,
  deliver: async () => ({ ok: true as const, ref: "zips/c/x.zip",
    sha256: "a".repeat(64) }) });

function host(dir: string, owner = "job") {
  const rec = fileRecords(dir);
  const e = { records: rec, settings: SERVICE_DEFAULTS, owner,
    ports: { socialOrders: recordsPorts(rec, seams()) } as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: alarmStore({
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) }) } } } as never;
  const row = JOBS.find((j) => j.id === "social-order")!;
  return { rec, tick: (at = AT) => socialOrderJobs(e, row, "dune", at,
    "Asia/Dubai") };
}
// the pieces here are posts: the order bought says so (5dj)
const open = (r: ReturnType<typeof memoryRecords>) => openSocialOrder(r, {
  client: "dune", order: "o1", business: "Dune Bakery", count: 2,
  regulated: false, perPeriod: { static: 2 } });

const pay = (id: string, amount: number) => ({ order: "o1",
  paid: true as const, event: { id, amount, currency: "AED", at: AT } });

describe("the facts of an order", () => {
  it("opens unconfirmed and unpaid, once", async () => {
    const r = memoryRecords();
    expect(await open(r)).toMatchObject({ briefConfirmed: false,
      paid: false });
    await confirmSocialBrief(r, "dune", "o1", { business: "Dune",
      sector: "food", goals: "orders", tone: "warm", days: ["Mon"] });
    expect((await open(r)).briefConfirmed).toBe(true);
  });
  it("is paid by the verified event, once; a second changes nothing",
    async () => {
      const r = memoryRecords();
      await open(r);
      const a = await markSocialPaid(r, "dune", "o1", pay("evt_1", 90000));
      const b = await markSocialPaid(r, "dune", "o1", pay("evt_2", 1));
      expect(a.payment?.event).toBe("evt_1");
      expect(b.payment?.event).toBe("evt_1");
    });
  it("planted: an order that was never opened cannot be paid", async () => {
    await expect(markSocialPaid(memoryRecords(), "dune", "nope",
      pay("e", 1))).rejects.toThrow();
  });
});

describe("three holders of one folder", () => {
  it("the screen's act is taken in by the job, once, from another handle",
    async () => {
      const dir = mkdtempSync(path.join(tmpdir(), "soc-"));
      const job = host(dir);
      await open(job.rec);
      await confirmSocialBrief(job.rec, "dune", "o1", { business: "D",
        sector: "f", goals: "g", tone: "t", days: [] });
      await job.tick();
      // unpaid: nothing is made
      expect(await socialPieces(job.rec, "dune", "o1")).toEqual([]);
      // the payment call-back, a second process on the same folder
      const callback = fileRecords(dir);
      await markSocialPaid(callback, "dune", "o1", pay("evt", 90000));
      await job.tick();
      const screen = fileRecords(dir);
      expect((await socialPieceView(screen, "dune", "o1", "p1"))?.status)
        .toBe("waiting");
      await recordSocialAct(screen, "dune", "o1", { piece: "p1",
        kind: "approve" }, AT);
      await recordSocialAct(screen, "dune", "o1", { piece: "p2",
        kind: "approve" }, AT);
      await job.tick(); await job.tick();
      const st = await socialPieces(job.rec, "dune", "o1");
      expect(st.map((p) => p.approvedBy)).toEqual(["client", "client"]);
      expect((await job.rec.get<{ done?: boolean }>("social-order",
        "dune/o1"))?.done).toBe(true);
    });
  it("planted: another client's act is not this order's", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "soc-"));
    const job = host(dir);
    await open(job.rec);
    await confirmSocialBrief(job.rec, "dune", "o1", { business: "D",
      sector: "f", goals: "g", tone: "t", days: [] });
    await markSocialPaid(job.rec, "dune", "o1", pay("e", 1));
    await job.tick();
    await recordSocialAct(job.rec, "olive", "o1", { piece: "p1",
      kind: "approve" }, AT);
    await job.tick();
    expect((await socialPieces(job.rec, "dune", "o1"))[0]?.status)
      .toBe("waiting");
  });
});
