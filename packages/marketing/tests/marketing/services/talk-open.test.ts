// Talk as in an office: anyone, anything, as often as it takes, several
// at once and several colleagues in one; long messages; the runaway is
// seen; the record is read whole.
import { MARKETING_AGENTS, MARKETING_TALK_TURN_CHARS }
  from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { marketingTalkHold } from "../../../src/marketing";
import { CLIENT, m2aRig, runFor, storeDoc } from "./m2a-kit";
import { answer, asked, call, close, done, moveOf, order, Q, talkOf, type Rig }
  from "./talk-kit";

const PM = "project-manager";
const open = (r: Rig) => runFor(r, "copywriter", "start", "copy-deliverable");
const ask = async (h: Awaited<ReturnType<typeof open>>,
  to: string | string[], question = Q, more: object = {}) =>
  call(h.host, "consult", { to, question, ...more });
const taskOf = async (r: Rig, id: string) => {
  const t = await r.ports.store.get(CLIENT, "task", id);
  if (!t.ok) throw new Error(t.message);
  return t.record;
};

describe("who may be asked, and about what", () => {
  it("any agent, by any agent", async () => {
    const h = await open(await m2aRig());
    const others = MARKETING_AGENTS.map((a) => a.id)
      .filter((a) => a !== "copywriter");
    const refused: string[] = [];
    for (const to of others) {
      const a = await ask(h, to);
      if (!a.ok) refused.push(`${to}: ${a.message}`);
    }
    expect(others.length).toBeGreaterThan(20);
    expect(refused).toEqual([]);
  });
  it("a matter the signed brief already asks the client", async () => {
    const r = await m2aRig();
    await storeDoc(r, "client-brief", 2, "signed-off", { signOff: {
      by: "account-manager", date: "2026-12-06" } }, CLIENT, false,
    (b: any) => {
      b.snapshot.zone = { notKnown: "The licence copy", askedOf: "owner" };
      return b;
    });
    const a = await ask(await open(r), PM, "What is the zone?");
    expect(a.ok, a.message).toBe(true);
  });
  it("refuses one colleague that is none, and asks nobody", async () => {
    const r = await m2aRig();
    const a = await ask(await open(r), [PM, "nobody"]);
    expect(a.ok).toBe(false);
    const l = await r.ports.store.list(CLIENT, "consult");
    expect(l.ok && l.records.length).toBe(0);
  });
});

describe("as many as the work needs", () => {
  it("has five open at once and resumes once all are in", async () => {
    const r = await m2aRig();
    const h = await open(r);
    const ids: string[] = [];
    for (let n = 0; n < 5; n += 1) {
      const a = await ask(h, PM, `Question ${n}?`);
      expect(a.ok, a.message).toBe(true);
      ids.push(a.output.consult);
    }
    for (const id of ids.slice(0, 4)) await answer(r, id, PM, "Yes.");
    expect((await taskOf(r, h.task.id)).state).toBe("blocked");
    await answer(r, ids[4]!, PM, "Yes.");
    const t = await taskOf(r, h.task.id);
    expect(t.state).toBe("queued");
    expect(t.todo).toContain("More answers are in (4)");
    for (const id of ids) {
      const c = await close(r, id, "copywriter", true);
      expect(c.ok, c.message).toBe(true);
    }
    expect((await done(h)).ok).toBe(true);
  });
});

describe("several colleagues in one talk", () => {
  const two = [PM, "creative-director"];
  async function both() {
    const r = await m2aRig();
    const h = await open(r);
    const a = await ask(h, two);
    expect(a.ok, a.message).toBe(true);
    const [x, y] = a.output.consults as string[];
    return { r, h, x: x!, y: y! };
  }
  it("is confirmed once, with every answer seen", async () => {
    const { r, h, x, y } = await both();
    await answer(r, x, PM, "Warm.");
    expect((await taskOf(r, h.task.id)).state).toBe("blocked");
    expect((await done(h)).ok).toBe(false);
    await answer(r, y, "creative-director", "Plain.");
    expect((await taskOf(r, h.task.id)).state).toBe("queued");
    const c = await close(r, x, "copywriter", true);
    expect(c.ok, c.message).toBe(true);
    for (const id of [x, y]) {
      expect((await talkOf(r, id)).state).toBe("confirmed");
    }
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
  });
  it("is not ended while one answer is missing", async () => {
    const { r, x } = await both();
    await answer(r, x, PM, "Warm.");
    const c = await close(r, x, "copywriter", true);
    expect(c.ok).toBe(false);
    expect((await talkOf(r, x)).state).toBe("answered");
  });
  it("asks all again, and reads in order as one talk", async () => {
    const { r, h, x, y } = await both();
    await answer(r, x, PM, "Warm.");
    await answer(r, y, "creative-director", "Plain.");
    const a = await close(r, x, "copywriter", false, "Which one?");
    expect(a.ok, a.message).toBe(true);
    expect((await talkOf(r, y)).state).toBe("open");
    const got = await call(h.host, "talk_read", { talk: x });
    expect(got.ok, got.message).toBe(true);
    const text = JSON.stringify(got.output);
    const order = ["Warm.", "Plain.", "Which one?"].map((w) =>
      text.indexOf(w));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(text.split(Q).length - 1).toBe(1);
  });
});

describe("who may read a talk", () => {
  it("its sides only: another agent sees neither it nor its line",
    async () => {
      const r = await m2aRig();
      const { h, id } = await asked(r);
      const other = r.tools.forRun({ client: CLIENT,
        agent: "seo-specialist" as never,
        task: { ...h.task, agent: "seo-specialist" as never },
        step: h.step });
      const one = await call(other, "talk_read", { talk: id });
      expect(one.ok).toBe(false);
      const list = await call(other, "talk_read", {});
      expect(JSON.stringify(list.output)).not.toContain(id);
      const c = await moveOf(r, id, "marketing-strategist");
      for (const side of [h.host, c.host]) {
        expect((await call(side, "talk_read", { talk: id })).ok).toBe(true);
        expect(JSON.stringify((await call(side, "talk_read", {})).output))
          .toContain(id);
      }
    });
});

describe("the one asked may ask before it answers", () => {
  it("goes on to its answer, and answers when it has asked", async () => {
    const r = await m2aRig();
    const { h, id } = await asked(r);
    const c = await moveOf(r, id, "marketing-strategist");
    const sub = await call(c.host, "consult",
      { to: PM, question: "Is there a date?" });
    expect(sub.ok, sub.message).toBe(true);
    expect((await taskOf(r, c.task.id)).state).toBe("blocked");
    const inner = sub.output.consult as string;
    await answer(r, inner, PM, "The first.");
    const back = await close(r, inner, "marketing-strategist", true);
    expect(back.ok, back.message).toBe(true);
    // ending its own talk does not end the task it was asked in
    expect((await taskOf(r, c.task.id)).state).not.toBe("done");
    expect((await answer(r, id, "marketing-strategist", "Warm.")).ok)
      .toBe(true);
    await close(r, id, "copywriter", true);
    expect((await done(h)).ok).toBe(true);
  });
  it("may answer first and end its own talk later", async () => {
    const r = await m2aRig();
    const { id } = await asked(r);
    const c = await moveOf(r, id, "marketing-strategist");
    const sub = await call(c.host, "consult", { to: PM, question: "When?" });
    const inner = sub.output.consult as string;
    const a = await answer(r, id, "marketing-strategist", "Warm.");
    expect(a.ok, a.message).toBe(true);
    expect((await taskOf(r, c.task.id)).state).toBe("done");
    await answer(r, inner, PM, "Friday.");
    const end = await close(r, inner, "marketing-strategist", true);
    expect(end.ok, end.message).toBe(true);
  });
  it("keeps the order and the matter of the talk it serves", async () => {
    const r = await m2aRig();
    const h = await open(r);
    await order(r, "C-0001-J002");
    const host = r.tools.forRun({ client: CLIENT, agent: "copywriter" as never,
      task: { ...h.task, jobNumber: "C-0001-J002" }, step: h.step });
    const a = await call(host, "consult", { to: PM, question: Q });
    const c = await moveOf(r, a.output.consult, PM);
    const s = await call(c.host, "consult",
      { to: "creative-director", question: "And?" });
    const inner = await talkOf(r, s.output.consult);
    expect(inner.jobNumber).toBe("C-0001-J002");
    expect(inner.matter).toBe(h.task.id);
    // every task of the talk names the order: a strict folder asks it
    expect(c.task.jobNumber).toBe("C-0001-J002");
    await answer(r, inner.id, "creative-director", "Yes.");
    await close(r, inner.id, PM, false, "Which day?");
    const again = await moveOf(r, inner.id, "creative-director");
    expect(again.task.jobNumber).toBe("C-0001-J002");
  });
});

describe("room for a real message", () => {
  const long = (w: string) => `${w} `.repeat(MARKETING_TALK_TURN_CHARS
    / (w.length + 1)).trim();
  it("holds 6,000 characters a turn and tells how to read", async () => {
    const r = await m2aRig();
    const h = await open(r);
    const q = long("tone");
    const a = await ask(h, PM, q, { ref: ["copy-deliverable@1",
      "client-brief@2"] });
    expect(a.ok, a.message).toBe(true);
    const id = a.output.consult as string;
    const c = await moveOf(r, id, PM);
    expect(c.task.todo.length).toBeLessThanOrEqual(2000);
    expect(c.task.todo).toContain("talk_read");
    expect(c.task.builtFrom.length).toBe(2);
    await answer(r, id, PM, long("warm"));
    const t = await taskOf(r, h.task.id);
    expect(t.todo.length).toBeLessThanOrEqual(2000);
    expect(t.todo).toContain("talk_close");
    expect(t.todo).toContain("talk_read");
    const rec = await talkOf(r, id);
    expect(rec.turns!.map((x) => x.text)).toEqual([q, long("warm")]);
    expect((await call(h.host, "talk_read", {})).ok).toBe(true);
  });
});

describe("a runaway is seen, not cut", () => {
  it("shows the operator its name and cost, and goes on", async () => {
    const r = await m2aRig();
    const h = await open(r);
    for (let n = 0; n < 8; n += 1) {
      const a = await ask(h, PM, `Question ${n}?`);
      expect(a.ok, a.message).toBe(true);
      await answer(r, a.output.consult, PM, "Yes.");
      expect((await close(r, a.output.consult, "copywriter", true)).ok)
        .toBe(true);
    }
    const seen = await r.ports.notify.list(CLIENT, { kind: "operator" });
    const mine = seen.ok ? seen.items.filter((i) =>
      i.refersTo.includes(`copywriter-with-${PM}`)) : [];
    expect(mine.length).toBe(2);
    expect(mine[0]!.refersTo.join(" ")).toMatch(/turns-12 cost-\d+\.\d\d/);
  });
});

// Random rings: each agent asks the next while it waits, the last asks
// one already waiting; whoever has nothing out answers. It never locks.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function ring(seed: number) {
  const next = rng(seed);
  const pick = <T>(l: T[]) => l[Math.floor(next() * l.length)]!;
  const all = MARKETING_AGENTS.map((a) => a.id as string)
    .filter((a) => a !== "copywriter");
  const who = ["copywriter"];
  while (who.length < 3 + Math.floor(next() * 3)) {
    who.push(pick(all.filter((a) => !who.includes(a))));
  }
  const r = await m2aRig();
  const h = await open(r);
  let host = h.host;
  let last = "";
  // the chain, then the last closes the ring on one already waiting
  const back = pick(who.slice(0, -1));
  for (const [n, to] of [...who.slice(1), back].entries()) {
    const a = await call(host, "consult", { to, question: `Q${n}?` });
    expect(a.ok, `seed ${seed}: ${a.message}`).toBe(true);
    last = a.output.consult;
    host = (await moveOf(r, last, to)).host;
  }
  for (let steps = 0; steps < 60; steps += 1) {
    const l = await r.ports.store.list(CLIENT, "consult",
      (c) => c.state !== "confirmed");
    if (!l.ok || l.records.length === 0) break;
    const moves = [];
    for (const { record: c } of l.records) {
      const by = c.state === "open" ? c.to : c.asker;
      const at = await taskOf(r, by === c.asker ? c.askerTask
        : c.consultTask);
      if (at.state !== "blocked") moves.push({ c, by });
    }
    expect(moves.length, `locked, seed ${seed}`).toBeGreaterThan(0);
    const m = pick(moves);
    const out = m.c.state === "open"
      ? await answer(r, m.c.id, m.by, "Yes.")
      : await close(r, m.c.id, m.by, true);
    expect(out.ok, `seed ${seed}: ${out.message}`).toBe(true);
  }
  expect((await done(h)).ok, `seed ${seed}`).toBe(true);
  expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
}

describe("a ring of questions does not lock", () => {
  it("in forty random rings", async () => {
    for (let seed = 1; seed <= 40; seed += 1) await ring(seed);
  }, 120_000);
});
