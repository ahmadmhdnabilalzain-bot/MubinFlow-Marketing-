// The real worker process does consent's clock work: a reading the second
// seat could not give is asked for again, and a picture question left
// unanswered goes to the account manager. Started by `serveWorker`.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  marketingFixture, marketingMessageKey,
} from "@payroll/marketing/marketing";
import { serveWorker, wiringOf } from "../src";
import { CLIENT, ENV, freshDb, hand, host } from "./kit";

const own = (name: string, extra: object = {}) => ({
  ...marketingFixture(name), client: CLIENT, ...extra });
const PRINT = "a".repeat(64);
const AT = "2026-12-20T06:00:00.000Z";

describe("the worker's consent clock", () => {
  it("reads again and files the unanswered row", async () => {
    vi.stubEnv("MF_JOBS_ROOT", mkdtempSync(path.join(tmpdir(), "jobs-")));
    // the model is a stand-in; what matters is that the call gets to it,
    // through the usage gateway
    let calls = 0;
    const session = { run: async () => {
      calls += 1;
      throw new Error("no model here");
    } };
    const clock = hand(Date.UTC(2026, 11, 28, 6), 1);
    const h = await host(await freshDb(), { now: clock, session });
    const rec = own("period-budget") as unknown as { period: string };
    for (const [c, r] of [["period-budget", rec],
      ["scope", own("scope", { period: rec.period })],
      ["settings", own("client-settings")],
      ["profile", own("client-profile")]] as const) {
      expect((await h.ports.store.create(CLIENT, c, r as never)).ok).toBe(
        true);
    }
    expect((await h.openClient(CLIENT, { userId: "u-owner", name: "Owner",
      role: "client-owner" })).ok).toBe(true);
    const put = async (c: string, r: object) => expect((await h.ports.store
      .create(CLIENT, c as never, r as never)).ok, c).toBe(true);
    await put("client-consent", { client: CLIENT, id: "q1",
      kind: "picture", subject: PRINT, words: "May we use it?",
      chat: "intake-chat/website", askedAt: AT, after: {},
      answer: "open" });
    const id = marketingMessageKey("intake-chat/website", AT);
    await put("consent-read", { client: CLIENT, id,
      chat: "intake-chat/website", at: AT, done: false, tries: 1,
      due: AT, words: "hmm" });
    const stop = new AbortController();
    const run = serveWorker(h, stop.signal,
      { wiring: await wiringOf(h, { ...ENV }) });
    const rows = async () => {
      const l = await h.ports.store.list(CLIENT, "alarm",
        (a) => a.subject.startsWith("consent asks "));
      return l.ok ? l.records.length : 0;
    };
    for (let i = 0; i < 300 && !(await rows() && calls);
      i++) await new Promise((r) => setTimeout(r, 100));
    // the failed reading is due again in ten minutes, then an hour: the
    // running worker's own later tick asks for it once that has passed
    const first = calls;
    clock.add(61 * 60_000);
    for (let i = 0; i < 800 && calls === first; i++) {
      await new Promise((r) => setTimeout(r, 100));
    }
    expect(calls).toBeGreaterThan(first);
    stop.abort();
    await run;
    expect(await rows()).toBe(1);
    expect(calls).toBeGreaterThan(0);
    await h.close();
  }, 150_000);
});
