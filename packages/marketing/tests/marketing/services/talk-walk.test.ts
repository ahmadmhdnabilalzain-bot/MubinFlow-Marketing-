// The open talk through the real orchestrator, the agents played by a
// script: a talk of two, one of them asks on, that one asks back to the
// first asker (a ring), and every talk ends confirmed with no hand.
import { marketingAnswerAlarm } from
  "../../../src/marketing/services/figures-learning";
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingTalkHold } from "../../../src/marketing";
import { askAsClient, CLIENT, m2aRig } from "./m2a-kit";

const A = "marketing-strategist";
const B = "creative-director";
const C = "project-manager";

const run = (tool: string, input: object) =>
  ({ tool, input: { client: CLIENT, ...input } });

async function walk() {
  let first = "";
  const asked = new Set<string>();
  const once = (k: string) => !asked.has(k) && !!asked.add(k);
  const r = await m2aRig({ script: (t) => {
    const talk = /[Tt]alk "([^"]+)"/.exec(t.todo)?.[1];
    if (t.todo.startsWith("You asked")) {
      // end what you opened, then go on: a colleague still gets an answer
      return { calls: [run("talk_close",
        { talk, settled: true, words: "Taken." }),
      ...(t.artifact === "consult" ? [run("consult_answer",
        { consult: t.key, answer: `Answer of ${t.agent}.` })] : [])] } as never;
    }
    if (t.artifact === "consult") {
      if (t.agent === A && once("a-asks-on")) {
        return { calls: [run("consult",
          { to: C, question: "What does the plan allow?" })] } as never;
      }
      if (t.agent === C && once("ring-back")) {
        return { calls: [run("consult",
          { to: first, question: "Which month is it for?" })] } as never;
      }
      return { calls: [run("consult_answer",
        { consult: t.key, answer: `Answer of ${t.agent}.` })] } as never;
    }
    if (once("opens")) {
      first = t.agent;
      return { calls: [run("consult",
        { to: [A, B], question: "Which tone suits the offer?" })] } as never;
    }
    return { calls: [] } as never;
  } });
  await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
  const w = await r.make().runClient({ client: CLIENT,
    period: "2026-12-01-31d" });
  return { r, w, first: () => first };
}

describe("open talk through the orchestrator", () => {
  it("ends a talk of two, a sub-talk and a ring, all confirmed",
    async () => {
      const { r, w, first } = await walk();
      expect(w.ok).toBe(true);
      const l = await r.ports.store.list(CLIENT, "consult");
      const all = l.ok ? l.records.map((x) => x.record) : [];
      // this script's receivers use no seeded document, so their
      // hand-overs stay open and hold: nothing else may be left
      const talks = all.filter((t) => t.channel === "consult");
      const left = all.filter((t) => t.state !== "confirmed");
      expect(left.length).toBeGreaterThan(0);
      expect(left.filter((t) => t.channel !== "hand-over")).toEqual([]);
      const lines = talks.map((t) => `${t.asker} -> ${t.to} [${t.state}]`
        + `: ${(t.turns ?? []).map((x) => `${x.by} ${x.kind}`).join(", ")}`);
      if (process.env.TALK_PROOF) {
        writeFileSync(process.env.TALK_PROOF, `${lines.join("\n")}\n`
          + `runs: ${w.ok ? w.walk.ran.length : 0}\n`
          + `hold: ${await marketingTalkHold(r.ports.store, CLIENT)}\n`);
      }
      expect(talks.length).toBe(4);
      expect(talks.some((t) => t.to === first()), lines.join("\n")).toBe(true);
      expect(talks.map((t) => t.state), lines.join("\n"))
        .toEqual(talks.map(() => "confirmed"));
      expect(await marketingTalkHold(r.ports.store, CLIENT))
        .toContain("waits for");
    });
});

describe("a run that ends without its answer", () => {
  it("takes the talk up to the manager, stuck by name, never lost",
    async () => {
    const r = await m2aRig({ script: (t) => {
      // nor does the account manager consult from the alarm's own task
      if (["consult", "escalation"].includes(t.artifact)) {
        return { calls: [] } as never;
      }
      return { calls: t.agent === "copywriter" ? [] : [run("consult",
        { to: "copywriter", question: "Warm?" })] } as never;
    } });
    await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
    const w = await r.make().runClient({ client: CLIENT,
      period: "2026-12-01-31d" });
    const l = await r.ports.store.list(CLIENT, "consult");
    const open = l.ok ? l.records.map((x) => x.record)
      .filter((t) => t.channel === "consult") : [];
    expect(open.length).toBeGreaterThan(0);
    const stopped = w.ok ? w.walk.stopped.map((x) => x.task) : [];
<<<<<<< HEAD
    for (const t of open) expect(stopped).toContain(t.consultTask);
    // a held talk's row never begets a chain of further rows
    expect(w.ok && w.walk.boundReached).toBe(false);
||||||| merged common ancestors
    for (const t of open) expect(stopped).toContain(t.consultTask);
=======
    const l2 = await r.ports.store.list(CLIENT, "task");
    const tasks = l2.ok ? l2.records.map((x) => x.record) : [];
    // the manager was asked, gave nothing, and the wait is on their task
    for (const t of open) {
      const his = tasks.find((k) => k.id === t.consultTask)!;
      expect(his.agent).toBe(t.ruler);
      expect(stopped).toContain(his.id);
    }
>>>>>>> origin/claude/w-fourth-join
  });
  it("ends in a wait where the alarm's own task asks the same seat",
    async () => {
      const r = await m2aRig({ script: (t) => {
        return { calls: t.agent === "copywriter" ? [] : [run("consult",
          { to: "copywriter", question: "Warm?" })] } as never;
      } });
      await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
      const w = await r.make().runClient({ client: CLIENT,
        period: "2026-12-01-31d" });
      expect(w.ok && w.walk.boundReached).toBe(false);
      const l = await r.ports.store.list(CLIENT, "consult");
      const tasks = await r.ports.store.list(CLIENT, "task",
        (x) => x.artifact === "escalation");
      const alarmed = new Set(tasks.ok ? tasks.records
        .map((x) => x.record.id) : []);
      expect(alarmed.size).toBeGreaterThan(0);
      expect(l.ok && l.records.filter((x) =>
        alarmed.has(x.record.askerTask))).toEqual([]);
      // answering the alarm gets the silent seat asked again
      const asked = async () => {
        const got = await r.ports.store.list(CLIENT, "agent-run",
          (x) => x.agent === "copywriter");
        return got.ok ? got.records.length : 0;
      };
      const before = await asked();
      const open = await r.ports.store.list(CLIENT, "alarm",
        (x) => x.kind === "talk-held");
      const subject = open.ok ? open.records[0]!.record.subject : "";
      const said = await marketingAnswerAlarm(r.ports.store, CLIENT,
        "talk-held", subject, "2026-12-26T10:00:00.000Z",
        "account-manager", { kind: "action", words: "Ask again." });
      expect(said).toEqual({ ok: true });
      await r.make().runClient({ client: CLIENT,
        period: "2026-12-01-31d" });
      expect(await asked()).toBeGreaterThan(before);
    });
});
