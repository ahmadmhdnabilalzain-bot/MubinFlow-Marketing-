// One client with an order chat's message filed, and the production
// worker brought up and down around it.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, vi } from "vitest";
import { marketingTalkConfirm } from "@payroll/engine/marketing";
import {
  marketingFileSupport, marketingFixture, type MarketingSupportDraft,
  type MarketingSupportDrafter,
} from "@payroll/marketing/marketing";
import { serveWorker, wiringOf, type ProdHost } from "../src";
import { CLIENT, ENV, freshDb, hand, host } from "./kit";

export const HOUR = 3_600_000;

const own = (name: string, extra: object = {}) => ({
  ...marketingFixture(name), client: CLIENT, ...extra });

async function setUp(h: ProdHost) {
  const budget = own("period-budget") as unknown as { period: string };
  for (const [c, r] of [["period-budget", budget],
    ["scope", own("scope", { period: budget.period })],
    ["settings", own("client-settings")],
    ["profile", own("client-profile")]] as const) {
    expect((await h.ports.store.create(CLIENT, c, r as never)).ok)
      .toBe(true);
  }
  expect((await h.openClient(CLIENT, { userId: "u-owner", name: "Owner",
    role: "client-owner" })).ok).toBe(true);
  const filed = await marketingFileSupport({ store: h.ports.store,
    now: () => h.time.iso(), fallbackClient: CLIENT,
    limit: { hit: async () => 0 } }, { client: CLIENT, topic: "other",
    order: "order-1", email: "owner@placeholder.example",
    visitor: "u-owner", message: "When is my first post?", lang: "en",
    chat: true });
  expect(filed.ok).toBe(true);
}

export async function orderChat(seat: () => MarketingSupportDraft) {
  vi.stubEnv("MF_JOBS_ROOT", mkdtempSync(path.join(tmpdir(), "jobs-")));
  const db = await freshDb();
  const clock = hand(Date.UTC(2026, 11, 28, 6), 1);
  const session = { run: async () => { throw new Error("no model"); } };
  const boot = () => host(db, { now: clock, session });
  let h = await boot();
  await setUp(h);
  const seats: string[] = [];
  const draft: MarketingSupportDrafter = async (a) => {
    seats.push(a.seat);
    return seat();
  };
  /** One life of the worker: up, until `done`, and down again. */
  const life = async (done: () => Promise<boolean>) => {
    h = await boot();
    const stop = new AbortController();
    const run = serveWorker(h, stop.signal,
      { wiring: await wiringOf(h, { ...ENV }), draft });
    let ok = false;
    for (let i = 0; i < 400 && !ok; i++) {
      await new Promise((r) => setTimeout(r, 100));
      ok = await done();
    }
    stop.abort();
    await run;
    return ok;
  };
  const list = async <K extends "alarm" | "client-message">(k: K) => {
    const l = await h.ports.store.list(CLIENT, k);
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  /** This chat's open rows only. */
  const rows = async () => (await list("alarm")).filter((a) => !a.closedAt
    && a.figures.startsWith("support entry "));
  const answered = async () => {
    const l = await h.ports.store.list(CLIENT, "consult",
      (c) => c.channel === "support" && c.state === "answered");
    return l.ok ? l.records : [];
  };
  /** The reading seat passes what is answered. */
  const pass = async () => {
    for (const { record, version } of await answered()) {
      const m = marketingTalkConfirm(record, record.asker, "Received.",
        h.time.iso());
      expect(m.ok).toBe(true);
      if (m.ok) {
        await h.ports.store.replace(CLIENT, "consult", m.talk, version);
      }
    }
  };
  return { clock, seats, life, rows, answered, pass, h: () => h,
    sent: () => list("client-message"), close: () => h.close() };
}
