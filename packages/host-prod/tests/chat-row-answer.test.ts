// What the watch owes a waiting client reaches them through the host's
// real start: a person's answer on the chat's row, and, where nobody
// answered in time, the chat agent's own line. Each once, with two hosts
// on one database and a restart. The seats are stand-ins.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  marketingAnswerAlarm, marketingSafeRoadRow, type MarketingWatchAfter,
} from "@payroll/marketing/marketing";
import { serveBackground, wiringOf, type ProdHost } from "../src";
import { CLIENT, ENV, freshDb, hand, host } from "./kit";

const WORDS = "We start on Monday, and you will see it here.";
const LINE = "We have your question and have not answered it yet.";
const seats: MarketingWatchAfter = {
  watch: async () => ({ ok: true, lost: false, reason: "", words: "ok" }),
  write: async () => ({ en: LINE, ar: "وصلنا سؤالك ولم نرد بعد." }) };

async function world() {
  vi.stubEnv("MF_JOBS_ROOT", mkdtempSync(path.join(tmpdir(), "jobs-")));
  const db = await freshDb();
  const clock = hand(Date.UTC(2026, 11, 7, 9), 1);
  const session = { run: async () => { throw new Error("no model"); } };
  const boot = () => host(db, { now: clock, session });
  const h = await boot();
  const at = h.time.iso();
  const chat = { client: CLIENT, order: "o1", service: "website",
    status: "open" as const, scenario: null, floor: {}, brief: {},
    ready: false, briefVersion: 0, study: null, startedAt: at,
    uploads: [], benchmarks: [],
    safeRoad: { at, reason: "a price", turn: 1, told: true },
    turns: [{ from: "client" as const, text: "How much is it?", at },
      { from: "agent" as const, text: "A person has this.", at }] };
  expect((await h.ports.store.create(CLIENT, "intake-chat",
    chat as never)).ok).toBe(true);
  expect(await marketingSafeRoadRow(h.ports.store, chat as never))
    .toBe(true);
  const said = async (x: ProdHost, text: string) => {
    const l = await x.ports.store.list(CLIENT, "intake-chat");
    return l.ok ? l.records[0]!.record.turns
      .filter((t) => t.text === text).length : -1;
  };
  /** Both hosts up through the real start until `done`, then down. */
  const up = async (done: (x: ProdHost) => Promise<boolean>) => {
    const stop = new AbortController();
    const two = [await boot(), await boot()];
    const wirings = await Promise.all(two.map((x) =>
      wiringOf(x, { ...ENV })));
    const runs = two.map((x, i) => serveBackground(x, stop.signal, {
      id: `host-${i}`, wiring: wirings[i]!, env: {},
      seats: { watchSeats: seats } }));
    let ok = false;
    for (let n = 0; n < 300 && !ok; n++) {
      await new Promise((r) => setTimeout(r, 100));
      ok = await done(two[0]!);
    }
    await new Promise((r) => setTimeout(r, 500));
    stop.abort();
    await Promise.all(runs);
    return ok;
  };
  return { h, clock, boot, up, said };
}

describe("the watch on the host's real start", () => {
  it("sends a person's answer once, and again not after a restart",
    async () => {
      const w = await world();
      w.clock.add(60_000);
      const l = await w.h.ports.store.list(CLIENT, "alarm",
        (a) => a.shelf === "chat");
      expect(await marketingAnswerAlarm(w.h.ports.store, CLIENT,
        "talk-held", l.ok ? l.records[0]!.record.subject : "",
        w.h.time.iso(), "account-manager", { kind: "action", words: WORDS,
          reply: { do: "own-reply" } })).toEqual({ ok: true });
      expect(await w.up(async (x) => await w.said(x, WORDS) > 0))
        .toBe(true);
      w.clock.add(60 * 60_000);
      await w.up(async () => false);
      expect(await w.said(await w.boot(), WORDS)).toBe(1);
    }, 200_000);

  it("sends the late line once where nobody answered", async () => {
    const w = await world();
    w.clock.add(3 * 86_400_000);
    expect(await w.up(async (x) => await w.said(x, LINE) > 0)).toBe(true);
    w.clock.add(86_400_000);
    await w.up(async () => false);
    expect(await w.said(await w.boot(), LINE)).toBe(1);
  }, 200_000);
});
