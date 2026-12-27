// The answer a person typed on a chat's row reaches that chat through the
// production runner, once: after a restart, and with two runners at once.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingSafeRoadRow,
} from "@payroll/marketing/marketing";
import { runnerSteps, runnerTick, wiringOf } from "../src";
import { CLIENT, freshDb, hand, host } from "./kit";

const WORDS = "We start on Monday, and you will see it here.";

describe("a chat row's answer on the runner", () => {
  it("is sent once across restarts and two runners", async () => {
    const db = await freshDb();
    const clock = hand();
    const boot = () => host(db, { now: clock });
    const first = await boot();
    const at = first.time.iso();
    const chat = { client: CLIENT, order: "o1", service: "website",
      status: "open" as const, scenario: null, floor: {}, brief: {},
      ready: false, briefVersion: 0, study: null, startedAt: at,
      uploads: [], benchmarks: [],
      safeRoad: { at, reason: "a price", turn: 1, told: true },
      turns: [{ from: "client" as const, text: "How much is it?", at },
        { from: "agent" as const, text: "A person has this.", at }] };
    expect((await first.ports.store.create(CLIENT, "intake-chat",
      chat as never)).ok).toBe(true);
    expect(await marketingSafeRoadRow(first.ports.store, chat as never))
      .toBe(true);
    const rows = async (h = first) => {
      const l = await h.ports.store.list(CLIENT, "alarm",
        (a) => a.shelf === "chat");
      return l.ok ? l.records.map((x) => x.record) : [];
    };
    clock.add(60_000);
    expect(await marketingAnswerAlarm(first.ports.store, CLIENT,
      "talk-held", (await rows())[0]!.subject, first.time.iso(),
      "account-manager", { kind: "action", words: WORDS,
        reply: { do: "own-reply" } })).toEqual({ ok: true });
    // the press is stored; a new process does the sending
    const two = [await boot(), await boot()];
    const tick = async (h: typeof first, id: string) => runnerTick(h,
      runnerSteps(h, await wiringOf(h, {}), id)
        .filter((s) => s.id === "chat-answers"), id);
    clock.add(2 * 60_000);
    await Promise.all(two.map((h, i) => tick(h, `r${i}`)));
    clock.add(2 * 60_000);
    const later = await boot();
    await tick(later, "r9");
    const got = await later.ports.store.list(CLIENT, "intake-chat");
    expect(got.ok && got.records[0]!.record.turns
      .filter((t) => t.text === WORDS)).toHaveLength(1);
    expect((await rows(later))[0]!.closedWhy)
      .toBe("your answer is in the chat");
  }, 120_000);
});
