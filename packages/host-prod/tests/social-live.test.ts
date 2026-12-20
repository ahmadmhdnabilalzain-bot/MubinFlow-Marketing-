// The live scenario of W-SOCPROD (LEDGER 4kg): a UAE bakery's content
// order, from sign-up to the delivery zip, on the production ports. The
// model calls go through the real door (metered, capped); the senior
// seat is the existing stand-in (4ua, 4sm hold the Opus review and the
// judging). Runs only with SOCPROD_LIVE=1 and files its output.
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import {
  fileRecords, JOBS, queuedMessages, recordSocialAct, socialOrderJobs,
} from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { jobsEnv } from "../src/runner-steps";
import { briefOfBook } from "../src/social-ports";
import { CLIENT } from "./kit";
import { pay, world } from "./social-world";

const LIVE = process.env["SOCPROD_LIVE"] === "1";
const OUT = process.env["SOCPROD_OUT"] ?? "/tmp/w-socprod-run.txt";
const lines: string[] = [];
const say = (s: string) => { lines.push(s); fs.writeFileSync(OUT,
  `${lines.join("\n")}\n`); };
const T0 = Date.parse("2026-12-21T08:00:00Z");
const iso = (h: number) => new Date(T0 + h * 3_600_000).toISOString();
const lib = (f: string) => import(pathToFileURL(path.resolve(
  import.meta.dirname, "../../../tools/lib", f)).href);

/** The kept copy stores each text in short pieces (lines stay short). */
const unchunk = (v: unknown): unknown[] => (Array.isArray(v)
  ? (typeof v[0] === "string" ? v.join("") : v.map(unchunk))
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v)
    .map(([k, x]) => [k, unchunk(x)])) : v) as never as unknown[];
const REPLAY = process.env["SOCPROD_REPLAY"] === "1";
const KEPT = path.resolve(import.meta.dirname,
  "../../../docs/verification/w-socprod-live-pieces.json");
describe.skipIf(!LIVE && !REPLAY)("W-SOCPROD live: sign-up to the zip", () => {
  it("runs a bakery's order on the production ports", async () => {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), "socprod-"));
    const svc = path.join(work, "svc");
    process.env["MARKETING_SERVICE_FOLDER"] = svc;
    process.env["MARKETING_ZIPS_DIR"] = path.join(work, "zips");
    process.env["MF_JOBS_ROOT"] = path.join(work, "jobs");
    const w = await world();
    say(`order ${w.order} (organic-social), brief signed`);
    const { socialSeams } = await lib("social-order-seams.mjs");
    const { claudeAsk } = await lib("claude-ask.mjs");
    const { RULES, parsePieces } = await lib("social-loop.mjs");
    const model = "claude-sonnet-5-5";
    const text = async (task: string) => (await claudeAsk({ model,
      system: RULES, task })).text as string;
    const brief = async (c: string, o2: string) =>
      briefOfBook(w.h)(c, o2);
    const kept = unchunk(JSON.parse(fs.readFileSync(KEPT, "utf8")));
    const live = {
      write: async (b: unknown, days: string[], platform: string) =>
        parsePieces(await text(`Platform: ${platform}\nDays: ${
          days.join(", ")}\n<brief>${JSON.stringify(b)}</brief>`)),
      repair: async (b: unknown, p: unknown, why: string[]) =>
        parsePieces(await text(`Rewrite this one post, fixing: ${why.join(
          "; ")}\n<brief>${JSON.stringify(b)}</brief>\n${JSON.stringify(
          [p])}`))[0],
      revise: async (b: unknown, p: unknown, request: string) =>
        parsePieces(await text(`Change this one post as the client asked: `
          + `${request}\n<brief>${JSON.stringify(b)}</brief>\n${
            JSON.stringify([p])}`))[0],
      // the existing stand-in of the senior seat (Opus review held)
      seat: async () => ({ ok: true }) };
    // the replay hands back the copy the live run's writer made (kept
    // in docs/verification): no model call, the rest of the path runs
    const replay = { ...live, write: async () => kept,
      repair: async (_b: unknown, p: unknown) => p,
      revise: async (_b: unknown, p: unknown) => p };
    const agents = REPLAY ? replay : live;
    const seams = socialSeams({ agents, briefOf: brief, base: work,
      platform: "instagram", jobsRoot: process.env["MF_JOBS_ROOT"]!,
      capUsd: 0.45, job: (x: string) => `INT-socprod-${x.toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}` });
    const env = jobsEnv(w.h, { env: {}, social: seams }, "live");
    const job = JOBS.find((j) => j.id === "social-order")!;
    const tick = async (h: number) => { const r = await socialOrderJobs(
      env as never, job, CLIENT, iso(h), "Asia/Dubai");
    say(`+${h}h tick -> ${JSON.stringify(r)}`); return r; };
    await tick(0);
    say("before payment: nothing made (4re)");
    await pay(w.h, w.s, w.order);
    say("verified payment event settled through the call-back");
    await tick(1);
    const rec = pgRecords(w.h.db, w.h.time.iso);
    const sent = async () => (await queuedMessages(rec, CLIENT))
      .map((m) => `${m.kind}: ${m.en}`);
    say(`client messages:\n  ${(await sent()).join("\n  ")}`);
    const acts = fileRecords(path.join(svc, "service"));
    const act = (piece: string, k: "approve" | "comment", at: number) =>
      recordSocialAct(acts, CLIENT, w.order, k === "approve"
        ? { piece, kind: "approve" } : { piece, kind: "comment",
          text: "Please mention we open at 7am" }, iso(at));
    if (!REPLAY) {
      await act("p1", "approve", 2); await act("p2", "comment", 2);
      say("acts filed by the app's source: p1 approve, p2 comment");
      await tick(3);
      await act("p2", "approve", 4);
      say("the live run stops here: the spend cap is reached");
      return;
    }
    for (let i = 1; i <= kept.length; i++) await act(`p${i}`, "approve", 2);
    say(`acts filed by the app's source: approve p1 to p${kept.length}`);
    await tick(2); await tick(3);
    const d = await rec.get<{ ref: string; sha256: string; bytes: number }>(
      "social-delivery", `${CLIENT}/${w.order}`);
    expect(d?.sha256).toMatch(/^[0-9a-f]{64}$/);
    const { readZip } = await import(pathToFileURL(path.resolve(
      import.meta.dirname, "../../../apps/web/src/server/zip-store.ts"))
      .href) as { readZip(c: string, r: string): Uint8Array | null };
    const bytes = readZip(CLIENT, d!.ref)!;
    expect(createHash("sha256").update(bytes).digest("hex"))
      .toBe(d!.sha256);
    say(`delivery: zip kept, ${d!.bytes} bytes, sha256 ${d!.sha256}`);
    say(`final messages:\n  ${(await sent()).join("\n  ")}`);
    const usage = path.join(process.env["MF_JOBS_ROOT"]!, "internal");
    say(`usage lines under ${usage}:`);
    for (const f of fs.readdirSync(usage, { recursive: true })
      .map(String).filter((x) => x.endsWith("usage.jsonl"))) {
      say(fs.readFileSync(path.join(usage, f), "utf8").trim());
    }
    await w.h.close();
  }, 900_000);
});
