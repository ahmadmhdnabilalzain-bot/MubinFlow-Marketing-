// The client's acts after the build, and what the production door does
// with them, for the website launch walk (LEDGER 4lo, 4qr, 4rl, 4rg):
// the change chat, the final approval, the delivery step and the order
// rules. The store, the runner's delivery step and the rules are the
// production ones; the checks' recorded results stand in (4sm).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { vi } from "vitest";
import {
  marketingAdjustChat, marketingAdjustmentMade, marketingFileSiteBar,
  marketingAdjustmentReviewed, marketingFinalApproval,
  type MarketingAdjustAgentTurn,
} from "../../packages/marketing/src/marketing";
import { REQUIRED_CHECKS } from "../../packages/site-check/src/bar/index.mjs";
import { runOrderRules } from "../../packages/site-deploy/src";
import { allOrderWatch, runnerSteps } from "../../packages/host-prod/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { loadFixture } from "../../packages/contract/tests/marketing-fixture";
import { passFloor }
  from "../../packages/marketing/tests/marketing/floor-kit";
import { readZip }
  from "../../packages/marketing/tests/marketing/zip-kit";
import { readOrder, redate, writeOrder } from "./website-seats";
import type { Ctx } from "./website-seats";
import type { World } from "./world";

const HOUR = 3_600_000;

/** The client's acts and the door's answers after the build. `file`
 * names the order file of the walk. */
export function after(w: World, c: Ctx, file: () => string) {
  return {
    /** One revision round in the change chat (4lo, 4qr). */
    async revision(job: string) {
      const turns: MarketingAdjustAgentTurn[] = [{
        say: "I will make the phone number larger. Shall I go ahead?",
        request: "make the phone number larger", points: [{
          target: "header", change: "make the phone number larger" }] },
      { say: "Done: I have passed it on.", confirmed: true }];
      let n = 0;
      const chat = marketingAdjustChat({ ports: w.h.ports as never,
        agent: async () => turns[Math.min(n++, 1)]! });
      const by = { kind: "client" as const, id: c.client };
      const early = await chat.reply(c.client, job, "bigger phone", by);
      // the build the client reviews is filed in the store (stand-in
      // for the missing filing, WL-11)
      const f = loadFixture("website-build");
      const { release: _r, ...base } = f["envelope"] as {
        release?: unknown };
      const put = await w.h.ports.store.create(c.client, "document", {
        client: c.client, jobNumber: job, envelope: { ...redate(base,
          w.h.time.iso().slice(0, 10)), client: c.client, version: 40,
          status: "signed-off", signOff: { by: "operations-manager",
            date: w.h.time.iso().slice(0, 10) } },
        body: f["body"] } as never);
      if (!put.ok) throw new Error(put.message);
      n = 0;
      const ask = await chat.reply(c.client, job,
        "make the phone number larger", by);
      w.clock.add(60_000);
      const yes = await chat.reply(c.client, job, "yes", by);
      w.clock.add(60_000);
      const env = { store: w.h.ports.store, now: w.h.time.iso };
      const k = { client: c.client, job, round: 1 };
      const what = "make the phone number larger";
      const made = await marketingAdjustmentMade(env, k, { kind: "agent",
        id: "web-developer" }, what);
      const done = await marketingAdjustmentReviewed(env, k, { kind:
        "agent", id: "quality-reviewer" }, "approved", what);
      const said = ask.ok ? ask.say : "";
      if (process.env["WL_DEBUG"]) process.stdout.write(`\nCLK ${
        JSON.stringify(await w.h.ports.clock.now())} ${w.h.time.iso()}`);
      if (process.env["WL_DEBUG"]) process.stdout.write(`\nYES ${
        JSON.stringify([ask, yes, made, done]).slice(0, 900)}`);
      return { early: early.ok ? "ok" : (early as { code: string }).code,
        confirmed: ask.ok && yes.ok, made: made.ok,
        reviewed: done.ok && (done as { backToClient?: boolean })
          .backToClient === true, lines: JSON.stringify(said)
          .slice(0, 60) };
    },
    /** The client's final approval of the built site (4rl). */
    async approve(job: string) {
      const env = { store: w.h.ports.store, now: w.h.time.iso };
      await passFloor(env as never, c.client, job, 40);
      const at = w.h.time.iso();
      const r = await marketingFinalApproval(env, { kind: "client",
        id: "owner" }, { client: c.client, jobNumber: job, version: 40,
        at, approvedBy: { name: "Noor", role: "founder" },
        proof: "chat" } as never);
      return r.ok;
    },
    /** The site bar and the cold review of the approved version: the
     * checks' recorded results stand in (nothing in the production
     * door runs `site_check` on a client's build, WL-13). */
    async siteBar(job: string) {
      const win = Array.from({ length: 21 }, (_, i) => [String(i + 1),
        ["win", "tie", "win"]]);
      const env = { store: w.h.ports.store, now: w.h.time.iso };
      const r = await marketingFileSiteBar(env, { kind: "agent",
        id: "operations-manager" }, { client: c.client, jobNumber: job,
        version: 40, at: w.h.time.iso(), results: REQUIRED_CHECKS.map(
          (id: string) => ({ id, status: "PASS", evidence: "measured" })),
        cold: { sites: ["a", "b", "c"], scores: Object.fromEntries(
          win) } } as never);
      return r.ok;
    },
    /** BREAK WL-10: the approval and the hosting details the client
     * gives in the app reach the store only; they are put on the order
     * file here, as the missing bridge would. */
    bridgeApproval() {
      const o = readOrder(file());
      writeOrder(file(), { ...o, approved: { by: "Noor", at:
        w.h.time.iso() }, hosting: o.hosting });
    },
    /** The delivery step of the runner: the built site as a zip with
     * its set-up guides, kept as a file (nothing is published). */
    async handOver() {
      const base = fs.mkdtempSync(path.join(os.tmpdir(), "wl-builds-"));
      fs.cpSync(path.join(path.dirname(file()), "build"), path.join(base,
        c.job.toLowerCase()), { recursive: true });
      process.env["MARKETING_ZIPS_DIR"] = fs.mkdtempSync(path.join(
        os.tmpdir(), "wl-zips-"));
      (w.wiring as { builds?: string }).builds = base;
      const step = runnerSteps(w.h, w.wiring).find((x) =>
        x.id === "delivery")!;
      // the app's zip delivery reads the machine clock: it is set to
      // the walk's own day for the call, so the job's events stay in order
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(w.h.time.ms()));
      let delivered: string[];
      try { delivered = (await step.run()) as string[]; }
      finally { vi.useRealTimers(); }
      const all = await w.h.ports.store.list(c.client,
        "client-message" as never);
      const msgs = (all.ok ? all.records.map((x) => x.record as {
        reason: string; at: string; en?: string; ar?: string;
        text?: { en: string; ar: string } }) : [])
        .sort((a, b) => a.at.localeCompare(b.at));
      const zips = fs.readdirSync(process.env["MARKETING_ZIPS_DIR"]!, {
        recursive: true, encoding: "utf8" }).filter((f) =>
        f.endsWith(".zip"));
      const entries = zips[0] ? [...readZip(fs.readFileSync(path.join(
        process.env["MARKETING_ZIPS_DIR"]!, zips[0]))).keys()] : [];
      return { delivered, msgs, entries };
    },
    /** The order rules `hours` on: what they did, and the reminders
     * the store holds for the client. */
    async rulesAfter(hours: number) {
      w.clock.add(hours * HOUR);
      const watch = allOrderWatch(w.h, w.wiring)!;
      const env = { store: w.h.ports.store, now: w.h.time.iso };
      const done = await runOrderRules(env as never, c.client, watch,
        pgRecords(w.db, w.h.time.iso) as never);
      const l = await w.h.ports.store.list(c.client,
        "client-message" as never);
      const reminders = l.ok ? l.records.filter((x) => (x.record as {
        reason: string }).reason === "client-reminder").length : 0;
      return { done, reminders };
    },
    /** The order rules over the open order, a day and 31 days on. */
    async supportWindow() {
      const rec = pgRecords(w.db, w.h.time.iso);
      const watch = allOrderWatch(w.h, w.wiring)!;
      const env = { store: w.h.ports.store, now: w.h.time.iso };
      w.clock.add(24 * HOUR);
      const d1 = await runOrderRules(env as never, c.client, watch,
        rec as never);
      w.clock.add(30 * 24 * HOUR);
      const d31 = await runOrderRules(env as never, c.client, watch,
        rec as never);
      const open = !d31.some((x) => /closed/.test(x));
      return { d1, d31, open };
    }
  };
}
