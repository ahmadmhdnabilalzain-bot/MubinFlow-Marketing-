// A content order on the production host whose second read ends in a
// "stands" with one of the two seats silent (LEDGER 4er, 5dg). The job
// runner, the ports, the alarms and the approval road are the real ones;
// the writer, the seats and the pictures are stand-ins.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it, vi } from "vitest";
import {
  JOBS, recordSocialAct, socialOrderJobs,
} from "@payroll/marketing-worker-service";
import {
  marketingAnswerAlarm,
} from "@payroll/marketing/marketing";
import { pgRecords } from "../src/kv";
import { jobsEnv } from "../src/runner-steps";
import { CLIENT } from "./kit";
import { world } from "./social-world";

const T0 = Date.parse("2026-12-21T08:00:00Z");
const lib = (f: string) => import(pathToFileURL(path.resolve(
  import.meta.dirname, "../../../tools/lib", f)).href);

describe("a social order's second read with a silent seat", () => {
  it("asks by the clock, goes on after one answer and delivers", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: T0 });
    const work = fs.mkdtempSync(path.join(os.tmpdir(), "second-"));
    process.env["MARKETING_SERVICE_FOLDER"] = path.join(work, "svc");
    process.env["MARKETING_ZIPS_DIR"] = path.join(work, "zips");
    process.env["MF_JOBS_ROOT"] = path.join(work, "jobs");
    const w = await world({ pay: true });
    const { socialSeams } = await lib("social-order-seams.mjs");
    const { standInArabic } = await lib("social-arabic.mjs");
    const { standInPng } = await lib("social-pictures.mjs");
    const { lifting } = await lib("had-testkit.mjs");
    const { briefOfBook } = await import("../src/social-ports");
    const seen: string[] = [];
    const out = process.env["SECOND_STANDS_OUT"];
    const say = (line: string) => {
      if (out) fs.appendFileSync(out, `${line}\n`);
    };
    const now = { good: false, takes: 0 };
    const post = (day: string) => ({ kind: "post", platform: "instagram",
      day, hashtags: ["#bakery", "#Dubai", "#DemoBakery"],
      picture: "Loaves on marble in morning light",
      caption: { en: "Bread, ready by nine." } });
    const agents = {
      write: async (_b: unknown, days: string[]) => days.map(post),
      seat: async () => (seen.push("seat"), now.good
        ? { ok: true, reasons: ["it reads well now"] }
        : { ok: false, reasons: ["the line is flat"] }),
      repair: async (_b: unknown, p: { caption: object }) => {
        seen.push("repair");
        const takes = ["Warm bread, out by nine.",
          "Bread from our own oven, by nine.",
          "Nine o'clock, and the loaves are warm."];
        return now.good
          ? { ...p, caption: { en: takes[++now.takes % 3]! } } : p;
      },
      revise: async (_b: unknown, p: object) => p };
    const talkAsk = async (i: { kind: string; task?: string;
      ruling?: boolean }) => {
      seen.push(i.kind);
      if (i.kind === "lift") {
        const mark = lifting(i.task, "mood");
        if (i.task!.startsWith("Below is a review you wrote")) return mark;
        throw Object.assign(new Error("no such seat is available"),
          { noAnswer: true });
      }
      if (i.kind === "rule") return { stands: true, words: "It stands." };
      if (i.kind === "have") {
        return { confirmed: true, words: "I have it." };
      }
      if (i.kind === "confirm") return { settled: true, words: "Taken." };
      return { words: "Here is my answer.",
        ...(i.ruling ? { confirmed: true } : {}) };
    };
    const seams = socialSeams({ agents, talkAsk, base: work,
      platform: "instagram", jobsRoot: process.env["MF_JOBS_ROOT"],
      arabicGate: standInArabic,
      pictures: async () => ({ standIn: false, bytes: Buffer.concat(
        [standInPng(), Buffer.from("a picture of this test")]) }),
      briefOf: briefOfBook(w.h),
      secondRead: async () => (seen.push("second-read"),
        { road: "another-road", words: "Cut to one line." }),
      job: () => "INT-second" });
    const logged = { ...seams,
      senior: async (...a: unknown[]) => { const r = await (seams as never as
        { senior: (...x: unknown[]) => Promise<object> }).senior(...a);
        console.log("SENIOR", JSON.stringify(r).slice(0, 500)); return r; },
      release: async (c: string, o: string, said: object) => {
        console.log("RELEASE", JSON.stringify(said));
        return (seams as never as { release: (...x: unknown[]) =>
          Promise<unknown> }).release(c, o, said); } };
    const env = jobsEnv(w.h, { env: {}, social: logged } as never, "live");
    // one static post is the month, so one piece walks the whole road
    const ports = (env as { ports: { socialOrders: { facts:
      (c: string, o: string) => Promise<object> } } }).ports.socialOrders;
    const facts = ports.facts;
    ports.facts = async (c, o) => ({ ...await facts(c, o), count: 1,
      perPeriod: { static: 1 } });
    const job = JOBS.find((j) => j.id === "social-order")!;
    const open = async () => {
      const l = await w.h.ports.store.list(CLIENT, "alarm", () => true);
      return (l.ok ? l.records.map((x) => x.record) : [])
        .filter((a) => !a.closedAt && !a.answer);
    };
    const count = () => seen.reduce((n: Record<string, number>, s) =>
      ({ ...n, [s]: (n[s] ?? 0) + 1 }), {});
    const tick = async (hours: number) => {
      vi.setSystemTime(T0 + hours * 3_600_000);
      const r = await socialOrderJobs(env as never, job, CLIENT,
        new Date().toISOString(), "Asia/Dubai");
      say(`+${hours}h open ${(await open()).length} ${JSON.stringify(
        count())} ${JSON.stringify(r.map((x) => x.slot.split(":").at(-1)
        + " " + x.state))}`);
    };
    await tick(0);
    // three talks ruled "stands", the second read's among them
    expect((await open()).map((a) => a.matter!.split(":")[0]).sort())
      .toEqual(["p1/approval-return", "p1/approval-return",
        "p1/second-read"]);
    let asked = count()["lift"]!;
    for (const h of [0.2, 1.1, 6.1]) {
      await tick(h);
      expect(count()["lift"]!, `asked again at ${h} h`)
        .toBeGreaterThan(asked);
      asked = count()["lift"]!;
    }
    for (const h of [24, 72]) await tick(h);
    expect(await open()).toHaveLength(3);
    const before = count();
    now.good = true;
    for (const a of await open()) {
      const reply = () => marketingAnswerAlarm(w.h.ports.store,
        CLIENT, "talk-held", a.subject, new Date().toISOString(),
        "account-manager",
        { kind: "action", words: "Change the line." });
      const got = await reply();
      expect(got.ok, JSON.stringify(got)).toBe(true);
    }
    for (const h of [73, 74, 80]) await tick(h);
    // the maker took each finding once, and the signer read the piece
    expect(count()["repair"]! - before["repair"]!).toBe(3);
    expect(count()["seat"]! - before["seat"]!).toBe(1);
    expect(await open()).toHaveLength(0);
    await recordSocialAct(pgRecords(w.h.db, w.h.time.iso), CLIENT, w.order,
      { piece: "p1", kind: "approve" }, new Date().toISOString());
    for (const h of [81, 82, 100]) await tick(h);
    expect(await open()).toHaveLength(0);
    expect(await pgRecords(w.h.db, w.h.time.iso).get("social-delivery",
      `${CLIENT}/${w.order}`)).toBeDefined();
    say("delivered");
    vi.useRealTimers();
  }, 600_000);
});
