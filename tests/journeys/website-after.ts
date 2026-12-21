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
  marketingAdjustChat, marketingAdjustmentMade,
  marketingAdjustmentReviewed, marketingFinalApproval,
  marketingHostingAnswered, marketingRecordHosting,
  type MarketingAdjustAgentTurn,
} from "../../packages/marketing/src/marketing";
import { runOrderRules } from "../../packages/site-deploy/src";
import { allOrderWatch, runnerSteps } from "../../packages/host-prod/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { passFloor }
  from "../../packages/marketing/tests/marketing/floor-kit";
import { readZip }
  from "../../packages/marketing/tests/marketing/zip-kit";
import type { Ctx } from "./website-seats";
import type { World } from "./world";

const HOUR = 3_600_000;
/** The version of the build the production door files (WL-11). */
const BUILT = 1;

/** The built folder as the runner's builds folder holds it: one folder
 * for each job, named by its number. */
function builds(w: World, orderFile: string) {
  const w2 = w.wiring as { builds?: string };
  if (w2.builds) return;
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "wl-builds-"));
  const job = readJson(orderFile).jobNumber as string;
  fs.cpSync(path.join(path.dirname(orderFile), "build"), path.join(base,
    job.toLowerCase()), { recursive: true });
  w2.builds = base;
}
const readJson = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));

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
      await passFloor(env as never, c.client, job, BUILT);
      const at = w.h.time.iso();
      const r = await marketingFinalApproval(env, { kind: "client",
        id: "owner" }, { client: c.client, jobNumber: job, version: BUILT,
        at, approvedBy: { name: "Noor", role: "founder" },
        proof: "chat" } as never);
      return r.ok;
    },
    /** The runner's own `site-bar` step on the approved build (WL-13):
     * site_check runs on it and the cold review (a judging seat, held
     * and recorded) judges it; what it filed is what delivery reads. */
    async siteBar(job: string) {
      builds(w, file());
      const step = runnerSteps(w.h, w.wiring).find((x) =>
        x.id === "site-bar")!;
      const said = await step.run() as string[];
      const l = await w.h.ports.store.list(c.client,
        "job-site-bar" as never);
      return { said, filed: l.ok ? l.records.length : 0, job };
    },
    /** The client's hand-over choice on the job page: no host yet, so
     * the site is handed over as a zip (WL-10). */
    async chooseZip(job: string) {
      const r = await marketingRecordHosting({ store: w.h.ports.store,
        now: w.h.time.iso } as never, { client: c.client, jobNumber: job,
        host: "none-yet", registrar: "not yet chosen", dnsHolder:
        "unknown", at: w.h.time.iso(), by: { kind: "client",
          id: "owner" } } as never);
      return r.ok;
    },
    /** The client names the domain the site will use (hosting stays
     * "no host yet"): the same answer the job page files. */
    async nameDomain(job: string, domain: string) {
      const r = await marketingHostingAnswered({ store: w.h.ports.store,
        now: w.h.time.iso } as never, c.client, job, { kind: "client",
        id: "owner" }, { host: "none-yet", registrar: "", domain,
        dnsHolder: "unknown" });
      return r.ok;
    },
    /** The delivery step of the runner: the built site as a zip with
     * its set-up guides, kept as a file (nothing is published). */
    async handOver() {
      builds(w, file());
      process.env["MARKETING_ZIPS_DIR"] = fs.mkdtempSync(path.join(
        os.tmpdir(), "wl-zips-"));
      const was = w.wiring.deliver!;
      w.wiring.deliver = async (i) => {
        const r = await was(i);
        if (process.env["WL_DEBUG"]) process.stdout.write(`\nDELIVER ${
          JSON.stringify(r)}`);
        return r;
      };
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
      const zip = zips[0] ? readZip(fs.readFileSync(path.join(
        process.env["MARKETING_ZIPS_DIR"]!, zips[0]))) : new Map<
        string, string>();
      return { delivered, msgs, entries: [...zip.keys()], zip };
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
      w.clock.add(6 * 24 * HOUR);
      const d7 = await runOrderRules(env as never, c.client, watch,
        rec as never);
      w.clock.add(24 * 24 * HOUR);
      const d31 = await runOrderRules(env as never, c.client, watch,
        rec as never);
      const open = !d31.some((x) => /closed/.test(x));
      return { d1, d7, d31, open };
    }
  };
}
