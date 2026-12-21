// LIVE PROOF (LEDGER 4kg) of FIX-SOCIAL-ORDER: one social order through
// the real job machine (`runJobs`), the real record store (the host's
// database), the real order watch and the scheduler's real order rules.
// Only the makers, the senior seat and the client's acts are stood in.
// Set LIVE_OUT to a file path to keep the run's story there.
import { appendFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { runOrderRules } from "@payroll/marketing-site-deploy";
import { queuedMessages } from "@payroll/marketing-worker-service";
import { runJobs } from "@payroll/marketing-worker-service";
import type { ClientAct, SocialFacts, SocialOrderPorts, SocialPiece }
  from "@payroll/marketing-worker-service";
import { allOrderWatch, type RunnerWiring } from "../src";
import { pgRecords } from "../src/kv";
import { jobsEnv } from "../src/runner-steps";
import { CLIENT, freshDb, hand, host } from "./kit";

const H = 3_600_000, DAY = 24 * H;
const T0 = Date.UTC(2026, 11, 1, 8);
const out = process.env.LIVE_OUT;
if (out) writeFileSync(out, "");
const say = (s: string) => { if (out) appendFileSync(out, `${s}\n`); };
const piece = (id: string): SocialPiece => ({ id, kind: "post",
  platform: "instagram", day: "2026-12-23", files: [`${id}.png`],
  caption: { en: `Fresh bread ${id}`, ar: `خبز طازج ${id}` },
  standIn: false });

function doors() {
  const facts: SocialFacts = { briefConfirmed: true, paid: false,
    regulated: false, count: 3, business: "Kestrel Bakery" };
  const n = { make: 0, senior: 0, deliver: 0 };
  const seen: Record<string, number> = {};
  const acts: ClientAct[] = [];
  const settled: string[] = [];
  let crash = true;
  const ports: SocialOrderPorts = {
    orders: async () => ["o1"], facts: async () => facts,
    makeSet: async (_c, _o, k) => { n.make++; return { ok: true,
      pieces: Array.from({ length: k }, (_x, i) => piece(`p${i + 1}`)) }; },
    senior: async (_c, _o, p) => { n.senior++;
      if (crash && p.id === "p2") { crash = false;
        throw new Error("senior seat is down"); }
      seen[p.id] = (seen[p.id] ?? 0) + 1;
      return p.id === "p2" && (seen[p.id] ?? 0) <= 4
        ? { ok: false, reasons: ["tone is off for the brand"] }
        : { ok: true }; },
    repair: async (_c, _o, p) => p,
    revise: async (_c, _o, p, req) => ({ ...p, caption: {
      en: `${p.caption.en} (${req})`, ar: p.caption.ar } }),
    acts: async () => acts.splice(0),
    settle: async (_c, _o, id) => { settled.push(id); },
    deliver: async () => { n.deliver++; return { ok: true,
      ref: "zips/c/o1.zip", sha256: "a".repeat(64) }; } };
  return { ports, facts, n, acts, settled };
}

describe("LIVE: one social order, through the real machine", () => {
  it("runs the whole story", async () => {
    const clock = hand(T0);
    const h = await host(await freshDb(), { now: clock });
    const records = pgRecords(h.db, h.time.iso);
    const d = doors();
    const w = { social: d.ports, jobs: { socialOrders: d.ports } } as
      unknown as RunnerWiring;
    const watch = allOrderWatch(h, w)!;
    const tick = async (label: string) => {
      const ran = await runJobs(jobsEnv(h, w, "live"), CLIENT,
        h.time.iso());
      const r = await records.get<any>("social-order", `${CLIENT}/o1`);
      say(`${h.time.iso()} ${label}: step=${r?.step} since=${r?.since} `
        + `made=${!!r?.made} pieces=${(r?.pieces ?? []).map((p: any) =>
          `${p.id}:${p.status}`).join(",")} ran=${ran.map((x: any) =>
          x.state).join(",")}`);
      return r;
    };
    const rules = async (label: string) => {
      const done = await runOrderRules({ store: h.ports.store,
        now: h.time.iso } as never, CLIENT, watch, records as never);
      const r = await records.get<any>("social-order", `${CLIENT}/o1`);
      say(`${h.time.iso()} RULES ${label}: ${JSON.stringify(done)} `
        + `closed=${!!r?.closed}`);
      return r;
    };
    const msgKeys = async () => (await queuedMessages(records, CLIENT))
      .map((m) => m.key.replace("social/o1/", ""));

    say("== day 0: brief confirmed, not paid");
    expect((await tick("unpaid")).step).toBe("payment");

    say("== day 31: paid. The first set is made; the seat is down "
      + "midway (a crash)");
    clock.add(31 * DAY); d.facts.paid = true;
    await tick("paid, crash midway");
    const mid = await records.get<any>("social-order", `${CLIENT}/o1`);
    say(`made after the crash: makeSet calls=${d.n.make}, pieces kept=`
      + `${mid.pieces.map((p: any) => `${p.id}/${p.check}`).join(",")}`);
    expect(d.n.make).toBe(1);
    expect(mid.pieces).toHaveLength(3);

    say("== retry: nothing is made twice");
    clock.add(25 * H); // past the 24 hours the month is made in (4wm)
    const r1 = await tick("retry");
    say(`makeSet calls=${d.n.make} (must be 1), seat calls=${d.n.senior}`);
    expect(d.n.make).toBe(1);
    expect(r1.made).toBe(true);
    expect(r1.step).toBe("paid");
    expect(r1.since).toBe(new Date(T0 + 31 * DAY).toISOString());
    expect(r1.pieces.map((p: any) => p.status))
      .toEqual(["waiting", "held", "waiting"]);

    say("== the client reopens the brief the day after paying: the "
      + "order waits on them again; the old payment wait date must not "
      + "close it");
    clock.add(H); d.facts.briefConfirmed = false;
    expect((await rules("brief reopened, day 31")).closed).toBeFalsy();
    d.facts.briefConfirmed = true;

    say("== a double comment on one piece in one tick");
    d.acts.push({ id: "a1", piece: "p1", at: "", kind: "comment",
      text: "Make it warmer" },
    { id: "a2", piece: "p1", at: "", kind: "approve" });
    clock.add(H);
    await tick("double act");
    expect(d.settled).toEqual(["a1", "a2"]);
    expect(await msgKeys()).toContain("p1/busy/a2");
    say(`client was told: ${(await msgKeys()).filter((k) =>
      /busy/.test(k)).join(",")}`);

    say("== the held piece: the agency is told, the seat is asked again "
      + "each day, then it is released");
    const q = await records.get<any>("senior-queue",
      `${CLIENT}/o1/p2/held`);
    say(`agency queue: ${JSON.stringify(q)}`);
    expect(q).toMatchObject({ kind: "piece-held", status: "open" });
    for (let i = 0; i < 3; i++) {
      clock.add(25 * H); await tick(`day +${i + 1}`);
    }
    const rel = await records.get<any>("social-order", `${CLIENT}/o1`);
    expect(rel.pieces.find((p: any) => p.id === "p2").status)
      .not.toBe("held");
    say(`queue after release: ${JSON.stringify(await records.get(
      "senior-queue", `${CLIENT}/o1/p2/held`))}`);

    say("== 31 days in progress, brief confirmed: never closed");
    clock.add(31 * DAY);
    expect((await rules("day 31 in progress")).closed).toBeFalsy();

    say("== silence for 31 days after payment with the brief reopened: "
      + "the close still works, and the job's later save cannot undo it");
    d.facts.briefConfirmed = false;
    const shut = await rules("30 days of silence");
    expect(shut.closed).toBe(true);
    const marker = await records.get("social-order-closed",
      `${CLIENT}/o1`);
    say(`close marker: ${JSON.stringify(marker)}`);
    d.facts.briefConfirmed = true;
    const asked = d.n.senior;
    clock.add(H);
    const after = await tick("tick after the close");
    expect(after.closed).toBe(true);
    expect(d.n.senior).toBe(asked);
    say(`senior seat calls after the close: ${d.n.senior - asked}`);
    await h.close();
  });
});
