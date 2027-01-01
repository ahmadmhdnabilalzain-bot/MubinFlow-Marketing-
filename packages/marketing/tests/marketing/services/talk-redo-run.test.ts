// A ruled redo whose act is a tool's own work is run by the app itself:
// the maker is called with it, and the act it files closes it.
import { describe, expect, it } from "vitest";
import { marketingTalkFollow } from
  "../../../src/marketing/services/talks";
import {
  marketingTalkConfirm, marketingTalkRaise, marketingTalkRule,
} from "@payroll/engine/marketing";
import { CLIENT } from "./m2a-kit";
import { ask, judge, make } from "./mk-kit";
import { refusedAttempt, remake } from "./talk-n-probes";
import { AT, PERIOD, passes, stateOf, type Seat } from "./talk-redo-kit";

/** Ruled "does not stand", confirmed by both, then followed. */
export async function rule(store: any, id: string) {
  await store.transaction(CLIENT, async (tx: any) => {
    const got = await tx.get(CLIENT, "consult", id);
    const up = marketingTalkRaise(got.record);
    if (!up.ok) throw new Error(up.why);
    let m = marketingTalkRule(up.talk, up.talk.ruler!, "Make it again.",
      AT, false);
    for (const who of [up.talk.asker, up.talk.to]) {
      if (!m.ok) throw new Error(m.why);
      m = marketingTalkConfirm(m.talk, who, "I have the ruling.", AT);
    }
    if (!m.ok) throw new Error(m.why);
    await marketingTalkFollow(tx, m.talk, got.version,
      { now: AT, period: PERIOD });
    return { ok: true as const };
  });
}

async function ruled() {
  const a = await refusedAttempt();
  await rule(a.r.ports.store, a.id);
  return a;
}

const seats = (log: string[]): Seat => async (task, call) => {
  if (task.artifact !== "consult") return;
  if (task.agent === "generation-specialist") {
    log.push(JSON.stringify(await call("media_make", make("still-one",
      "key-talk-2", { redo: { replaces: 1, why: "Cold light" },
        words: "I warmed the light in the prompt." }))));
  }
  if (task.agent === "quality-reviewer") {
    log.push(JSON.stringify(await call("media_make", judge("still-one", 2,
      "accept", { words: "The light is warm now." }))));
  }
};

describe("a ruled attempt, by the app alone", { timeout: 30_000 }, () => {
  it("is made again, judged and settled", async () => {
    const a = await ruled();
    const log: string[] = [];
    const called = await passes(a.r, a.r.tools, seats(log));
    const s = await stateOf(a.r, a.id);
    expect(called.join()).toContain("generation-specialist");
    expect(log.join()).not.toContain('"ok":false');
    expect(s.due).toBe(false);
    expect(s.task?.state).toBe("done");
    const rows = await a.r.attempts.list(CLIENT, "k1");
    expect(rows.map((x) => x.state)).toEqual(["rejected", "accepted"]);
  });
  it("with a silent maker is counted and told", async () => {
    const a = await ruled();
    const called = await passes(a.r, a.r.tools, async () => {}, 24);
    const s = await stateOf(a.r, a.id);
    expect(called.filter((x) => x.startsWith("generation-specialist"))
      .length).toBeGreaterThan(0);
    const runs = await a.r.ports.store.list(CLIENT, "agent-run",
      (x) => x.task === s.t.consultTask);
    // real runs, ended done with nothing filed, on the talk's own clock
    expect(runs.ok && runs.records.length).toBeGreaterThanOrEqual(3);
    expect(runs.ok && runs.records.every((x) => x.record.state === "done"))
      .toBe(true);
    const mine = s.rows.filter((x: any) =>
      (x.subject + x.figures).includes(a.id));
    expect(mine).toHaveLength(1);
  });
});

const owedRows = (s: any, id: string) => s.rows.filter((x: any) =>
  (x.subject + x.figures).includes(id));
const redo = (key: string) => make("still-one", key, { redo: { replaces: 1,
  why: "Cold light" }, words: "I warmed the light in the prompt." });

describe("the bounds of a ruled redo", { timeout: 30_000 }, () => {
  it("with a silent reviewer is told once", async () => {
    const a = await ruled();
    const called = await passes(a.r, a.r.tools, async (task, call) => {
      if (task.artifact === "consult"
        && task.agent === "generation-specialist") {
        await call("media_make", redo("key-talk-2"));
      }
    }, 24);
    const s = await stateOf(a.r, a.id);
    expect(called.some((x) => x.startsWith("quality-reviewer "))).toBe(true);
    expect(s.due).toBe(true);
    expect(owedRows(s, a.id)).toHaveLength(1);
    expect(await a.r.attempts.list(CLIENT, "k1")).toHaveLength(2);
  });
  it("with no attempt left is one row, nothing more paid", async () => {
    const a = await refusedAttempt();
    await passes(a.r, a.r.tools, async () => {}, 0);
    await remake(a.r, a.id);
    ask(await a.q.call("media_make", judge("still-one", 2, "refuse",
      { note: "Still cold" })));
    await rule(a.r.ports.store, a.id);
    const answers: boolean[] = [];
    await passes(a.r, a.r.tools, async (task, call) => {
      if (task.artifact !== "consult"
        || task.agent !== "generation-specialist") return;
      answers.push((await call("media_make", make("still-one", "key-talk-3",
        { redo: { replaces: 2, why: "Still cold" },
          words: "I warmed it more." }))).ok);
    }, 24);
    const s = await stateOf(a.r, a.id);
    expect(answers.length).toBeGreaterThan(0);
    expect(answers.every((ok) => !ok)).toBe(true);
    expect(owedRows(s, a.id)).toHaveLength(1);
    expect(await a.r.attempts.list(CLIENT, "k1")).toHaveLength(2);
  });
  it("killed after the provider answered is not paid twice", async () => {
    const a = await ruled();
    const inner = a.r.ports.media.generate.bind(a.r.ports.media);
    let paid = 0;
    a.r.ports.media.generate = (async (c: string, q: never) => {
      paid += 1;
      await inner(c, q);
      throw new Error("the process died");
    }) as never;
    let n = 0;
    await passes(a.r, a.r.tools, async (task, call) => {
      if (task.artifact !== "consult"
        || task.agent !== "generation-specialist") return;
      // the same redo, then the same under another key
      await call("media_make", redo("key-talk-2")).catch(() => {});
      await call("media_make", redo(`key-talk-again-${n += 1}`))
        .catch(() => {});
    }, 12);
    expect(paid).toBe(1);
    expect(owedRows(await stateOf(a.r, a.id), a.id)).toHaveLength(1);
  });
});
