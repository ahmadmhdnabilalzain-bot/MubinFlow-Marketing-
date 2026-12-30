// The chat desk (LEDGER 5bz): what a client sends is kept at once, the
// turn runs behind it, no wait is silent and nothing is lost or said
// twice. The clock is ours and the agent is slow, failing or killed.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { chatDesk, type DeskEngine } from "../src/server/chat-desk";
import { turnSaying } from "../../../tools/lib/turn-stop.mjs";

type Turn = { from: "client" | "agent"; text: string;
  ids?: string[] | undefined };
const gate = () => {
  let open!: () => void;
  const wait = new Promise<void>((r) => { open = r; });
  return { wait, open };
};

function world(o: { fail?: number; hold?: Promise<void>;
  keepOnFail?: boolean } = {}) {
  let now = 1_000_000;
  const turns: Turn[] = [];
  const calls: string[] = [];
  const team: string[] = [];
  let fails = o.fail ?? 0;
  const answer = (step: (s: "reading-site") => void) => async () => {
    step("reading-site");
    await o.hold;
    if (fails > 0) {
      fails -= 1;
      return { ok: false, code: "agent-refused", message: "boom" };
    }
    turns.push({ from: "agent", text: `answer ${turns.length}` });
    return { ok: true };
  };
  const engine: DeskEngine = {
    turns: async () => [...turns],
    reply: async (_c, _s, text, step) => {
      calls.push(`reply:${text}`);
      if (o.keepOnFail !== false) {
        turns.push({ from: "client", text, ids: turnSaying() });
      }
      return answer(step)();
    },
    resume: async (_c, _s, step) => {
      calls.push("resume");
      return answer(step)();
    },
    start: async () => ({ ok: true }),
    upload: async () => ({ ok: true }),
  };
  const records = memoryRecords();
  const make = (id = "w1") => chatDesk({ records, engine, id,
    now: () => now,
    judge: async (t) => ({ check: /there|where/i.test(t),
      more: /also/i.test(t) }),
    team: async (c, s, why) => { team.push(`${c}/${s}:${why}`); } });
  return { make, desk: make(), turns, calls, team, records,
    pass: (ms: number) => { now += ms; } };
}

const post = (w: ReturnType<typeof world>, id: string, text: string,
  desk = w.desk) => desk.post("c1", "website", { id, text });
const view = (w: ReturnType<typeof world>) => w.desk.view("c1", "website");

describe("kept at once", () => {
  it("keeps the words before any agent runs", async () => {
    const w = world();
    await post(w, "m1", "hello");
    const v = await view(w);
    expect(v.extras.map((e) => e.text)).toEqual(["hello"]);
    expect(v.busy).toBe(true);
    expect(w.calls).toEqual([]);
  });

  it("keeps one copy of a message sent twice", async () => {
    const w = world();
    await post(w, "m1", "hello");
    await post(w, "m1", "hello");
    await w.desk.run("c1", "website");
    expect(w.calls).toEqual(["reply:hello"]);
    expect((await view(w)).extras).toEqual([]);
  });

  it("keeps both of two devices and answers them once", async () => {
    const w = world();
    await post(w, "a", "from the phone");
    await post(w, "b", "from the laptop", w.make("w2"));
    await Promise.all([w.desk.run("c1", "website"),
      w.make("w2").run("c1", "website")]);
    expect(w.calls).toEqual(["reply:from the phone from the laptop"]);
  });
});

describe("the client leaves", () => {
  it("the study goes on and its answer is kept", async () => {
    const g = gate();
    const w = world({ hold: g.wait });
    await post(w, "m1", "see my site");
    const running = w.desk.run("c1", "website");
    // half an hour with no page open: nothing asks, nothing ticks
    w.pass(30 * 60_000);
    g.open();
    await running;
    expect(w.turns.at(-1)).toEqual({ from: "agent", text: "answer 1" });
    expect((await view(w)).busy).toBe(false);
  });
});

describe("a restart", () => {
  it("takes up a turn whose worker was killed, not twice", async () => {
    const stuck = gate();
    const w = world({ hold: stuck.wait });
    await post(w, "m1", "hello");
    void w.desk.run("c1", "website");
    await new Promise((r) => setTimeout(r, 5));
    w.pass(120_000);
    const again = w.make("w2");
    const next = again.sweep();
    await new Promise((r) => setTimeout(r, 5));
    stuck.open();
    await next;
    expect(w.calls).toEqual(["reply:hello", "resume"]);
    expect(w.turns.filter((t) => t.from === "client")).toHaveLength(1);
  });

  it("leaves a live worker's turn alone", async () => {
    const stuck = gate();
    const w = world({ hold: stuck.wait });
    await post(w, "m1", "hello");
    const first = w.desk.run("c1", "website");
    await new Promise((r) => setTimeout(r, 5));
    await w.make("w2").sweep();
    stuck.open();
    await first;
    expect(w.calls).toEqual(["reply:hello"]);
  });
});

describe("never silent", () => {
  it("says what it is truly doing after ten seconds", async () => {
    const stuck = gate();
    const w = world({ hold: stuck.wait });
    await post(w, "m1", "hello");
    const run = w.desk.run("c1", "website");
    await new Promise((r) => setTimeout(r, 5));
    expect((await view(w)).step).toBeNull();
    w.pass(11_000);
    expect((await view(w)).step).toBe("reading-site");
    stuck.open();
    await run;
    expect((await view(w)).busy).toBe(false);
  });

  it("writes a message before three minutes pass", async () => {
    const stuck = gate();
    const w = world({ hold: stuck.wait });
    await post(w, "m1", "hello");
    const run = w.desk.run("c1", "website");
    await new Promise((r) => setTimeout(r, 5));
    for (let i = 0; i < 17; i += 1) {
      w.pass(10_000);
      await w.desk.tick("c1", "website");
    }
    const lines = (await view(w)).extras.filter((e) => e.code);
    expect(lines.map((e) => e.code)).toEqual(["still-working"]);
    stuck.open();
    await run;
    // the answer is there: the word about waiting is gone
    expect((await view(w)).extras).toEqual([]);
  });
});

describe("are you there", () => {
  it("answers at once and does not ask the agent twice", async () => {
    const stuck = gate();
    const w = world({ hold: stuck.wait });
    await post(w, "m1", "hello");
    const run = w.desk.run("c1", "website");
    await new Promise((r) => setTimeout(r, 5));
    await post(w, "m2", "are you there?");
    const v = await view(w);
    expect(v.extras.map((e) => e.code ?? e.text))
      .toEqual(["are you there?", "still-here"]);
    stuck.open();
    await run;
    await w.desk.sweep();
    expect(w.calls).toEqual(["reply:hello"]);
    // the question moves into the talk, the status line goes
    expect((await view(w)).extras).toEqual([]);
    expect(await w.desk.asides("c1", "website"))
      .toEqual([{ base: 0, text: "are you there?" }]);
  });

  it("still passes on anything new said with it", async () => {
    const stuck = gate();
    const w = world({ hold: stuck.wait });
    await post(w, "m1", "hello");
    const run = w.desk.run("c1", "website");
    await new Promise((r) => setTimeout(r, 5));
    await post(w, "m2", "where are you? also we open at nine");
    stuck.open();
    await run;
    expect(w.calls).toEqual(["reply:hello",
      "reply:where are you? also we open at nine"]);
  });
});

describe("a failing turn", () => {
  it("tries again, then says so once and tells the team", async () => {
    const w = world({ fail: 4 });
    await post(w, "m1", "hello");
    for (let i = 0; i < 5; i += 1) {
      await w.desk.sweep();
      w.pass(400_000);
    }
    const codes = (await view(w)).extras.map((e) => e.code);
    expect(codes.filter((c) => c === "failed")).toHaveLength(1);
    expect(w.team).toHaveLength(1);
    // put aside: tried again an hour after it was
    w.pass(3_600_000);
    await w.desk.sweep();
    expect((await view(w)).busy).toBe(false);
    expect(w.turns.filter((t) => t.from === "client")).toHaveLength(1);
    expect(w.turns.at(-1)!.from).toBe("agent");
  });
});

describe("never gone", () => {
  it("shows the same talk a month later", async () => {
    const w = world();
    await post(w, "m1", "hello");
    w.pass(30 * 86_400_000);
    expect((await w.make("w9").view("c1", "website")).extras
      .map((e) => e.text)).toEqual(["hello"]);
  });
});

describe("an old question in a later turn", () => {
  it("is read from the record's place, not shown again", async () => {
    const w = world();
    await post(w, "m1", "hello");
    await post(w, "m2", "are you there?");
    await w.desk.run("c1", "website");
    await post(w, "m3", "a second thing");
    const live = (await view(w)).extras.map((e) => e.text);
    expect(live).toContain("a second thing");
    expect(live).not.toContain("are you there?");
    expect((await w.desk.asides("c1", "website")).map((a) => a.text))
      .toEqual(["are you there?"]);
  });
});
