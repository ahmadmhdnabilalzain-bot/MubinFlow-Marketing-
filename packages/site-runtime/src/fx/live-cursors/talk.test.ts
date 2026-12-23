import { describe, expect, it } from "vitest";
import { makeSender, type Sender } from "./peers";
import { makeTalker } from "./talk";
import type { Message } from "./protocol";

/** A clock with timers, and a road whose answers come when told. */
function world(answers = true) {
  let now = 0, n = 0;
  const due = new Map<number, { at: number; f: () => void }>();
  const sent: Message[] = [], open: (() => void)[] = [];
  const sender: Sender = makeSender("me000000me", 50, 0.002);
  const t = makeTalker(sender, {
    now: () => now,
    later: (f, ms) => { due.set(++n, { at: now + ms, f }); return n; },
    cancel: (id) => { due.delete(id); },
    send: (m) => { sent.push(m);
      return answers ? Promise.resolve()
        : new Promise<void>((ok) => { open.push(ok); }); },
  });
  const settle = async () => {
    for (let i = 0; i < 5; i += 1) await Promise.resolve();
  };
  const to = async (at: number) => {
    await settle();
    for (;;) {
      const next = [...due].filter(([, d]) => d.at <= at)
        .sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      due.delete(next[0]); now = next[1].at; next[1].f(); await settle();
    }
    now = at;
  };
  return { t, sent, to, open };
}
const last = (m: Message[]) => m[m.length - 1];

describe("the resting place of a pointer", () => {
  it("is sent when a move was held just after another went out",
    async () => {
      const w = world();
      w.t.move(0.1, 0.1);
      await w.to(10); w.t.move(0.2, 0.2);
      await w.to(55); w.t.move(0.3, 0.3);
      await w.to(60); w.t.move(0.4, 0.4);
      await w.to(1000);
      expect(last(w.sent)).toMatchObject({ x: 0.4, y: 0.4 });
    });
  it("is the last one, for any rhythm of moves", async () => {
    for (let gap = 1; gap < 75; gap += 1) {
      const w = world();
      for (let i = 1; i <= 6; i += 1) {
        w.t.move(i / 10, i / 10); await w.to(i * gap);
      }
      await w.to(2000);
      expect(last(w.sent), `every ${gap} ms`).toMatchObject({ x: 0.6 });
    }
  });
  it("is where it came back to, not the far point held between",
    async () => {
      const w = world();
      w.t.move(0.5, 0.5);
      await w.to(5); w.t.move(0.9, 0.9);
      await w.to(10); w.t.move(0.5, 0.5);
      await w.to(1000);
      expect(last(w.sent)).toMatchObject({ x: 0.5, y: 0.5 });
    });
});

describe("the order of messages", () => {
  it("one is on the road at a time, so none overtakes", async () => {
    const w = world(false);
    w.t.move(0.1, 0.1);
    await w.to(200); w.t.move(0.2, 0.2);
    await w.to(400); w.t.move(0.3, 0.3);
    await w.to(600);
    expect(w.sent).toHaveLength(1);
    w.open[0]!(); await w.to(800);
    expect(w.sent).toHaveLength(2);
    expect(last(w.sent)).toMatchObject({ x: 0.3 });
  });
  it("nothing more is sent once the visitor turned it off", async () => {
    const w = world(false);
    w.t.move(0.1, 0.1);
    await w.to(10); w.t.move(0.2, 0.2);
    w.t.stop(); w.open[0]!(); await w.to(1000);
    w.t.move(0.3, 0.3); await w.to(2000);
    expect(w.sent).toHaveLength(1);
    w.t.start(); w.t.move(0.4, 0.4);
    expect(w.sent).toHaveLength(2);
  });
});
