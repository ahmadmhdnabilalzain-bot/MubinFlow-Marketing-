// The real desk over the real chat session when the reply's checker is
// silent, a process dies between storing a reply and marking it, or a
// kept draft is lost. The client gets each reply once. Stand-ins only.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { afterEach, describe, expect, it, vi } from "vitest";
import { chatDesk, type DeskEngine, type DeskTurn }
  from "../src/server/chat-desk";
import { releaseRow } from "../../../tools/lib/talk-release.mjs";
import { markSent, settleChatTalks }
  from "../../../tools/lib/chat-settle.mjs";
import { chatSession } from "../../../tools/lib/gen-loop-chat.mjs";
import { turnAnswers, turnSaying } from "../../../tools/lib/turn-stop.mjs";
import { config } from "../../../tools/lib/gen-loop-testkit.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";

const START = Date.UTC(2026, 11, 7, 9);
const MIN = 60_000;
const PRICE = "The price is shown before payment.";
const SUNDAY = "Yes, we work Sundays.";
type Ask = { system?: string; task: string };

afterEach(() => { vi.useRealTimers(); });

/** A desk on one job folder; `w` scripts the checker and counts. */
function world() {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(START);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "desk-checker-"));
  const w = { speaks: false, mute: false, dieAtMark: false, down: false,
    calls: 0, asked: 0 };
  const turns: DeskTurn[] = [];
  const stored = new Set<string>();
  const ids = (t: string) => [...t.matchAll(/^(\S+\/m\d): /gm)]
    .map((m) => m[1]!);
  const ask = async (a: Ask) => {
    const all = `${a.system}${a.task}`;
    if (String(a.system).includes('"answered"')) {
      w.asked += 1;
      return { costUsd: 0, text: w.mute ? "" : JSON.stringify({ answered:
        Object.fromEntries(ids(a.task).map((i) => [i, true])),
        words: "All are answered." }) };
    }
    w.calls += 1;
    // the checker's points are about the reply on the price only
    const clean = !all.includes("price is shown");
    return { costUsd: 0, text: all.includes('"settled"')
      ? (w.speaks ? '{"settled":true,"words":"OK to send."}' : "")
      : JSON.stringify({ adjustments: clean ? [] : [{ what: "shorter",
        where: "all", rule: "support/bar" }],
        checked: [...a.task.matchAll(/^## segment (\S+)$/gm)]
          .map((m) => ({ segment: m[1], reason: "read" })) }) };
  };
  const chat = { ask, config: config(false) };
  let last = "";
  const session = chatSession({ run: async (r: {
    first?: string; emit(e: unknown): void }) => {
    const line = r.first!.split("\n").at(-1)!;
    last = line.startsWith("Adjust") ? last : line;
    w.calls += 1;
    r.emit({ kind: "message",
      text: /price/.test(last) ? PRICE : SUNDAY });
    return { reason: "finished", turns: 1, costMicros: 0, usage: {} };
  } }, { ...chat, services: ["support"] });
  const answer = async (text: string) => {
    const said: DeskTurn[] = [];
    try {
      if (w.down) {
        w.down = false;
        throw new Error("the model is down");
      }
      await withUsage({ job: "INT-intake-demo", dir }, () =>
        session.run({ first: text, emit: (e: { text: string }) => {
          // the store takes a reply to the same messages once
          const key = turnAnswers()?.join("+");
          if (!key || !stored.has(key)) {
            said.push({ from: "agent", text: e.text });
          }
          if (key) stored.add(key);
        } }));
    } catch (e) {
      return { ok: false, code: "agent-refused",
        message: (e as Error).message };
    }
    turns.push(...said);
    return { ok: true };
  };
  const engine: DeskEngine = { turns: async () => [...turns],
    reply: async (_c, _s, text) => {
      turns.push({ from: "client", text, ids: turnSaying() });
      return answer(text);
    },
    resume: async () => answer(turns.filter((t) => t.from === "client")
      .at(-1)!.text),
    start: async () => ({ ok: true }),
    upload: async () => ({ ok: true }),
    // as the record says which messages it holds a reply to
    answered: async () => [...stored].flatMap((k) => k.split("+")),
    stored: async (_c, _s, got) => {
      if (w.dieAtMark) {
        w.dieAtMark = false;
        throw new Error("the process died");
      }
      await markSent(dir, got);
    } };
  let now = START;
  const records = memoryRecords();
  const deskOf = () => chatDesk({ records, engine, id: "w",
    now: () => now, judge: async () => ({ check: false, more: true }),
    team: async () => {} });
  const desk = deskOf();
  const after = async (ms: number) => {
    now += ms;
    vi.setSystemTime(now);
    await desk.sweep().catch(() => {});
  };
  const say = async (id: string, text: string) => {
    await desk.post("demo", "website", { id, text });
    await desk.run("demo", "website").catch(() => {});
  };
  const rows = () => {
    const f = path.join(dir, "held.json");
    return fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, "utf8")) as
      { why: string }[]).map((r) => r.why) : [];
  };
  const got = () => turns.filter((t) => t.from === "agent")
    .map((t) => t.text);
  /** m1 held, then passed by the sweep's clock and not yet sent. */
  const passed = async () => {
    await say("m1", "What is the price?");
    w.speaks = true;
    vi.setSystemTime(START + 11 * MIN);
    await settleChatTalks(dir, chat);
  };
  const run = async (times: number) => {
    for (let i = 0; i < times; i += 1) await after(10 * MIN);
  };
  /** The held row released, the checker asked as a release asks it. */
  const release = async () => {
    const [row] = JSON.parse(fs.readFileSync(path.join(dir, "held.json"),
      "utf8")) as { matter: string }[];
    await releaseRow(path.join(dir, "order.json"), "INT-intake-demo",
      { matter: row!.matter, words: "", by: "clock", clock: true },
      { chat });
  };
  return { w, dir, say, rows, got, passed, run, after, release };
}

/** 30 hours of the clock; the hours at which the checker was asked. */
async function thirty(x: ReturnType<typeof world>) {
  const at: number[] = [];
  let asked = x.w.asked;
  for (let i = 0; i < 180; i += 1) {
    await x.after(10 * MIN);
    if (x.w.asked > asked) at.push((i + 1) / 6);
    asked = x.w.asked;
  }
  return at;
}

describe("the reply's checker", () => {
  it("silent: the reply is kept, one row, only the checker is asked",
    async () => {
      const x = world();
      x.w.speaks = true;
      x.w.mute = true;
      x.w.down = true;
      await x.say("m1", "Do you deliver?");
      await x.say("m2", "Do you work Sundays?");
      await x.run(2);
      const made = x.w.calls;
      const at = await thirty(x);
      expect(x.w.calls, "no rewrite is bought").toBe(made);
      expect(at.length).toBeLessThanOrEqual(8);
      expect(x.rows()).toHaveLength(1);
      expect(x.got()).toEqual([]);
      x.w.mute = false;
      await x.run(45);
      expect(x.got()).toEqual([SUNDAY]);
      expect(x.rows()).toEqual([]);
    });

  it("a death between storing and marking: the client has it once",
    async () => {
      const x = world();
      await x.passed();
      x.w.dieAtMark = true;
      await x.say("m2", "Do you work Sundays?");
      await x.run(20);
      expect(x.got()).toEqual([PRICE, SUNDAY]);
      expect(x.rows()).toEqual([]);
    });

  it("a lost draft: the passed reply still reaches the client, once",
    async () => {
      const x = world();
      await x.passed();
      fs.rmSync(path.join(x.dir, "chat-drafts"), { recursive: true,
        force: true });
      await x.say("m2", "Do you work Sundays?");
      await x.run(40);
      expect(x.got()).toEqual([PRICE, SUNDAY]);
      expect(x.rows()).toEqual([]);
    });

  it("a lost draft and no further message: the desk sends it by itself",
    async () => {
      const x = world();
      await x.passed();
      fs.rmSync(path.join(x.dir, "chat-drafts"), { recursive: true,
        force: true });
      await x.run(180);
      expect(x.got()).toEqual([PRICE]);
      expect(x.rows()).toEqual([]);
    });

  it("two messages, a lost draft, then silence: one answer to each",
    async () => {
      const x = world();
      await x.say("m1", "What is the price?");
      await x.say("m2", "Do you work Sundays?");
      x.w.speaks = true;
      vi.setSystemTime(START + 11 * MIN);
      await settleChatTalks(x.dir, { ask: async () => ({ costUsd: 0,
        text: '{"settled":true,"words":"OK to send."}' }),
        config: config(false) });
      fs.rmSync(path.join(x.dir, "chat-drafts"), { recursive: true,
        force: true });
      await x.run(180);
      expect(x.got().filter((t) => t === PRICE)).toHaveLength(1);
      expect(x.got().filter((t) => t === SUNDAY)).toHaveLength(1);
      expect(x.rows()).toEqual([]);
    });

  it("released, the yes late: the same reply goes, nothing drafted",
    async () => {
      const x = world();
      await x.say("m1", "What is the price?");
      expect(x.got()).toEqual([]);
      const made = x.w.calls;
      x.w.speaks = true;
      vi.setSystemTime(START + 11 * MIN);
      await x.release();
      await x.run(40);
      expect(x.got()).toEqual([PRICE]);
      expect(x.w.calls, "the one yes, nothing drafted anew").toBe(made + 1);
      expect(x.rows()).toEqual([]);
    });
});
