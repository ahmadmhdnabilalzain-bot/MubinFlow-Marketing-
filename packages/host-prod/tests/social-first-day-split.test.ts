// A paid package-2 order reaches the job with the first day and the
// video split the client filed, and the month's count (LEDGER 4wm,
// 4wn): through the form's own checks, the sign-up book's payment and
// the production ports, not a record typed for the test.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  JOBS, socialOrderJobs, SPLIT, type SocialPiece,
  type SocialSeams,
} from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { jobsEnv } from "../src/runner-steps";
import { socialBookPorts } from "../src/social-ports";
import { writeSocialForm } from "../src/social-form";
import { CLIENT } from "./kit";
import { pay, world } from "./social-world";

const FOLDER = fs.mkdtempSync(path.join(os.tmpdir(), "sfd-"));
process.env["MARKETING_SERVICE_FOLDER"] = FOLDER;
const DAY = 86_400_000;
const later = (days: number) => new Date(Date.now() + days * DAY)
  .toISOString().slice(0, 10);
const FORM = { platforms: [{ platform: "instagram", handle: "demo.bakes" }],
  goal: "orders", package: 2 };
const piece = (id: string): SocialPiece => ({ id, kind: "post",
  platform: "instagram", day: "2027-01-05", files: [`${id}.png`],
  standIn: false, caption: { en: `Bread ${id}`, ar: `خبز ${id}` } });

function seams() {
  const seen: { n: number; firstDay?: string; mix?: unknown }[] = [];
  const s: SocialSeams = {
    makeSet: async (_c, _o, n, _at, firstDay, mix) => {
      seen.push({ n, ...(firstDay ? { firstDay } : {}), mix });
      return { ok: true, pieces: Array.from({ length: n }, (_x, i) =>
        piece(`p${i + 1}`)) }; },
    senior: async () => ({ ok: true }), repair: async (_c, _o, p) => p,
    revise: async (_c, _o, p) => p,
    deliver: async () => ({ ok: true, ref: "zips/x.zip",
      sha256: "a".repeat(64) }) };
  return { s, seen };
}
const job = JOBS.find((j) => j.id === "social-order")!;

describe("the first day and the video split reach the job", () => {
  it("a paid package-2 order is made with 30 pieces, the chosen day "
    + "and the chosen split", async () => {
    const w = await world();
    // 21 days: 5 working days fit even over a UAE holiday run
    const day = later(21);
    const filed = await writeSocialForm(pgRecords(w.h.db, w.h.time.iso),
      CLIENT, w.order, { ...FORM, firstDay: day,
        videoSplit: { motion: 6, cinematic: 10 } });
    expect(filed.ok).toBe(true);
    await pay(w.h, w.s, w.order);
    const k = seams();
    const env = jobsEnv(w.h, { env: {}, social: k.s as never }, "w");
    await socialOrderJobs(env as never, job, CLIENT,
      new Date().toISOString(), "Asia/Dubai");
    expect(k.seen).toHaveLength(1);
    expect(k.seen[0]).toMatchObject({ n: 30, firstDay: day,
      mix: { static: 6, carousel: 8, motion: 6, cinematic: 10 } });
    await w.h.close();
  }, 90_000);
  it("without a choice the day is the earliest allowed and the split "
    + "8 and 8", async () => {
    const w = await world({ pay: true });
    await writeSocialForm(pgRecords(w.h.db, w.h.time.iso), CLIENT,
      w.order, FORM);
    const f = await socialBookPorts(w.h).facts(CLIENT, w.order);
    expect(f.count).toBe(30);
    expect(f.perPeriod).toMatchObject({ motion: 8, cinematic: 8 });
    expect(f.firstDay).toBeUndefined();
    expect(f.paidAt).toBeTruthy();
    await w.h.close();
  }, 90_000);
  it("a later change on the app wins over the form", async () => {
    const w = await world({ pay: true });
    await writeSocialForm(pgRecords(w.h.db, w.h.time.iso), CLIENT,
      w.order, { ...FORM, videoSplit: { motion: 6, cinematic: 10 } });
    await pgRecords(w.h.db, w.h.time.iso).put(SPLIT,
      `${CLIENT}/${w.order}`, { motion: 2, cinematic: 14 });
    const f = await socialBookPorts(w.h).facts(CLIENT, w.order);
    expect(f.perPeriod).toMatchObject({ motion: 2, cinematic: 14 });
    await w.h.close();
  }, 90_000);
  it("planted: a day inside 5 working days, or a split that does not add up, "
    + "is not filed", async () => {
    const w = await world();
    const r = pgRecords(w.h.db, w.h.time.iso);
    const a = await writeSocialForm(r, CLIENT, w.order,
      { ...FORM, firstDay: later(1) });
    expect(a).toMatchObject({ ok: false, code: "bad-first-day" });
    const b = await writeSocialForm(r, CLIENT, w.order,
      { ...FORM, videoSplit: { motion: 9, cinematic: 9 } });
    expect(b).toMatchObject({ ok: false, code: "bad-split" });
    await w.h.close();
  }, 90_000);
});
