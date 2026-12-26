// A chat handed to a person and left waiting: the service's own tick wakes
// the Account Manager's seat, and at most one more message reaches the
// client, only words another seat passed. Stand-in seats; no model.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerBy, marketingTalkWakeAt,
} from "@payroll/engine/marketing";
import { createService } from "../src/service";
import { memoryRecords } from "../src/records";
import { intakeWatchHook } from "../src/intake-watch-hook";
import { addClient, fakeJobs, jobsOnly, movingClock, open } from "./kit";

const C = "demo-bakery", AT = "2026-12-01T09:00:00.000Z";
const WORDS = { en: "A person has your request and writes to you today.",
  ar: "طلبك لدى أحد أفراد فريقنا وسيكتب إليك اليوم." };

async function world(said = "Is anyone there?") {
  const clock = movingClock(AT);
  const p = await open({ clock: clock.clock });
  await addClient(p, C);
  const store = p.ports.store;
  const turns = [{ from: "client", at: AT, text: said },
    { from: "agent", at: AT, text: "I am passing this to a person." }];
  const made = await store.create(C, "intake-chat", {
    client: C, order: "o1", service: "website", status: "open",
    scenario: null, turns, floor: {}, brief: {}, briefVersion: 0,
    uploads: [], study: null, ready: false, startedAt: AT,
    safeRoad: { at: AT, reason: "the client is angry", turn: 1,
      told: true } });
  if (!made.ok) throw new Error(made.message);
  const asked: string[] = [];
  const answers = { write: WORDS as typeof WORDS | null,
    pass: { ok: true, words: "Plain and true." } as
      { ok: boolean; words: string } | null };
  const seats = {
    write: async () => { asked.push("write"); return answers.write; },
    pass: async () => { asked.push("pass"); return answers.pass; } };
  const s = createService({ host: jobsOnly(p), jobs: fakeJobs().ports,
    records: memoryRecords(),
    handed: intakeWatchHook({ ports: { store } }, { seats }) });
  const chat = async () => {
    const got = await store.get(C, "intake-chat", C);
    if (!got.ok) throw new Error(got.message);
    return got;
  };
  const list = async <K extends "alarm" | "consult">(k: K) => {
    const l = await store.list(C, k);
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record);
  };
  const late = () => clock.to(new Date(Date.parse(
    marketingAnswerBy(AT)) + 60_000).toISOString());
  return { p, clock, store, asked, answers, chat, list, late,
    tick: () => s.tick() };
}

describe("a handed-over chat that waits", () => {
  it("is left alone until its time has passed", async () => {
    const w = await world();
    await w.tick();
    expect(w.asked).toEqual([]);
    expect(await w.list("alarm")).toEqual([]);
    await w.p.close();
  }, 120_000);

  it("gets one more message, of passed words, once", async () => {
    const w = await world();
    w.late();
    await w.tick();
    const st = (await w.chat()).record;
    expect(w.asked).toEqual(["write", "pass"]);
    expect(st.turns.slice(2)).toEqual([expect.objectContaining(
      { from: "agent", text: WORDS.en })]);
    expect(st.safeRoad?.passed).toMatchObject({ lang: "en", ...WORDS,
      by: "client-onboarding" });
    expect(await w.list("alarm")).toHaveLength(1);
    w.clock.hours(24);
    await w.tick();
    expect(w.asked).toHaveLength(2);
    expect((await w.chat()).record.turns).toHaveLength(3);
    await w.p.close();
  }, 120_000);

  it("writes in Arabic to a client who wrote in Arabic", async () => {
    const w = await world("هل من أحد؟");
    w.late();
    await w.tick();
    expect((await w.chat()).record.turns.at(-1)!.text).toBe(WORDS.ar);
    await w.p.close();
  }, 120_000);

  it("adds nothing when the client has written since", async () => {
    const w = await world();
    const got = await w.chat();
    await w.store.replace(C, "intake-chat", { ...got.record, turns: [
      ...got.record.turns, { from: "client", at: AT, text: "Hello?" }] },
    got.version);
    w.late();
    await w.tick();
    expect(w.asked).toEqual([]);
    expect((await w.chat()).record.turns).toHaveLength(3);
    await w.p.close();
  }, 120_000);

  it("never sends words the seat did not pass", async () => {
    const w = await world();
    w.answers.pass = { ok: false, words: "It promises a day." };
    w.late();
    await w.tick();
    expect((await w.chat()).record.turns).toHaveLength(2);
    // the writer is not asked again at every tick
    w.clock.minutes(5);
    await w.tick();
    expect(w.asked).toEqual(["write", "pass"]);
    w.answers.pass = { ok: true, words: "True now." };
    w.clock.hours(6);
    await w.tick();
    expect((await w.chat()).record.turns).toHaveLength(3);
    await w.p.close();
  }, 120_000);

  it.each(["write", "pass"] as const)("a silent %s seat is asked on the "
    + "common clock, and its words then go once", async (mute) => {
    const w = await world();
    const had = w.answers[mute];
    w.answers[mute] = null;
    w.late();
    const talk = async () => (await w.list("consult"))[0]!;
    for (let n = 0; n < 9; n += 1) {
      await w.tick();
      if (marketingTalkWakeAt(await talk())) break;
      w.clock.minutes(1);
    }
    const due = marketingTalkWakeAt(await talk())!;
    expect(due).toBeDefined();
    const before = w.asked.length;
    w.clock.minutes(1);
    await w.tick();
    expect(w.asked).toHaveLength(before);
    w.answers[mute] = had as never;
    w.clock.to(new Date(Date.parse(due) + 60_000).toISOString());
    await w.tick();
    await w.tick();
    expect((await w.chat()).record.turns).toHaveLength(3);
    expect((await talk()).state).toBe("confirmed");
    await w.p.close();
  }, 120_000);
});
