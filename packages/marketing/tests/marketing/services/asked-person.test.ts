// What an agent asks a person is a stored row first, asked once, and the
// answer reaches the agent's next task and wakes its work.
import { describe, expect, it } from "vitest";
import { marketingAskAnswer, marketingAskGoOn, marketingAsks,
  marketingConsultSteps, marketingToolHost } from "../../../src/marketing";
import { CLIENT, m2aRig, PERIOD, runFor, type M2aRig } from "./m2a-kit";

const AGENT = "marketing-strategist";
const Q = "Which of the two logo files is the current one?";
type Ans = { ok: boolean; message?: string; output?: any };

const rows = async (r: M2aRig) => {
  const l = await r.ports.store.list(CLIENT, "task",
    (t) => t.artifact === "escalation");
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record);
};
const notices = async (r: M2aRig) => {
  const l = await r.ports.notify.list(CLIENT, { kind: "operator" });
  return l.ok ? l.items : [];
};
const asking = async (r: M2aRig, version = 1) =>
  runFor(r, AGENT, "start", "research-dossier", version);
const ask = async (h: { call(n: string, i: unknown): Promise<unknown> },
  summary = Q, reason = "other") => (await h.call("escalate", {
  client: CLIENT, to: "person", reason, summary, urgent: false })) as Ans;
/** A new process over the same store. */
const restarted = (r: M2aRig, a: Awaited<ReturnType<typeof asking>>) =>
  marketingToolHost(r.ports, r.flagger, {}).forRun({ client: CLIENT,
    agent: AGENT as never, task: a.task, step: a.step });

describe("a question for a person", () => {
  it("is stored with the agent and its words, then noticed", async () => {
    const r = await m2aRig();
    const a = await ask((await asking(r)).host);
    expect(a.ok, a.message).toBe(true);
    const [row] = await rows(r);
    expect(row).toMatchObject({ agent: AGENT, state: "waiting-for-person" });
    expect(row!.todo).toContain(Q);
    expect((await notices(r)).map((n) => n.refersTo)).toEqual([[row!.id]]);
  });

  it("is one row asked again, after a restart and two at once",
    async () => {
      const r = await m2aRig();
      const first = await asking(r);
      const both = await Promise.all([ask(first.host), ask(first.host)]);
      expect(both.map((b) => b.ok)).toEqual([true, true]);
      const again = await ask(restarted(r, first), `  ${Q}  `);
      expect(again.ok, again.message).toBe(true);
      expect(await rows(r)).toHaveLength(1);
      expect(await notices(r)).toHaveLength(1);
      expect((await ask(first.host, "Which day do you open?")).ok)
        .toBe(true);
      expect(await rows(r)).toHaveLength(2);
    });

  it("that cannot be stored fails to the agent, with no notice",
    async () => {
      const r = await m2aRig();
      const a = await asking(r);
      const tx = r.ports.store.transaction.bind(r.ports.store);
      r.ports.store.transaction = (async () => ({ ok: false,
        code: "store-failed", message: "down" })) as never;
      const no = await ask(a.host);
      r.ports.store.transaction = tx;
      expect(no.ok).toBe(false);
      expect(await notices(r)).toEqual([]);
      expect(await rows(r)).toEqual([]);
    });

  it("marks a missing input as the client's to answer", async () => {
    const r = await m2aRig();
    await ask((await asking(r)).host, Q, "missing-input");
    expect(await marketingAsks(r.ports.store, CLIENT)).toMatchObject([
      { to: "client", words: Q, agent: AGENT }]);
  });

  it("gives the answer to the agent's next task, after a restart",
    async () => {
      const r = await m2aRig();
      const a = await asking(r);
      await ask(a.host);
      const waits = await a.host.call("task_update", { client: CLIENT,
        task: a.task.id, status: "blocked", note: "Waiting." }) as Ans;
      expect(waits.ok, waits.message).toBe(true);
      const [open] = await marketingAsks(r.ports.store, CLIENT);
      const give = () => marketingAskAnswer(r.ports.store, CLIENT,
        open!.id, "The blue one.");
      expect(await give()).toBe(true);
      expect(await give()).toBe(false);
      const all = await rows(r);
      expect(all[0]).toMatchObject({ state: "queued" });
      expect(all[0]!.todo).toContain(Q);
      expect(all[0]!.todo).toContain("The blue one.");
      expect(await marketingAsks(r.ports.store, CLIENT)).toEqual([]);
      const steps = await marketingConsultSteps(r.ports.store, CLIENT,
        PERIOD);
      expect(steps).toMatchObject([{ by: AGENT, task: open!.id }]);
      const mine = await r.ports.store.get(CLIENT, "task", a.task.id);
      expect(mine.ok && mine.record.state).toBe("queued");
      expect(mine.ok && mine.record.todo).toContain("The blue one.");
    });

  it("is run by the clock's walk and ends there", async () => {
    const read: string[] = [];
    const r = await m2aRig({ script: (t) => {
      if (!t.key?.startsWith("ask-")) return { calls: [] };
      read.push(t.todo);
      return { calls: [{ tool: "task_update", input: { client: CLIENT,
        task: t.id, status: "done" } }] };
    } });
    const a = await asking(r);
    await ask(a.host);
    const [open] = await marketingAsks(r.ports.store, CLIENT);
    const walk = async () => r.make().runClient({
      client: CLIENT, period: PERIOD });
    await walk();
    expect(read).toEqual([]);
    await marketingAskAnswer(r.ports.store, CLIENT, open!.id, "Blue.");
    const w = await walk() as { ok: boolean; message?: string };
    expect(w.ok, w.message).toBe(true);
    await walk();
    expect(read).toHaveLength(1);
    expect(read[0]).toContain("Blue.");
    const t = await r.ports.store.get(CLIENT, "task", open!.id);
    expect(t.ok && t.record.state).toBe("done");
  });

  it("releases the task that asked and no other", async () => {
    const r = await m2aRig();
    const one = await asking(r), two = await asking(r, 2);
    const other = await runFor(r, AGENT, "start", "research-dossier", 3);
    await ask(one.host);
    await ask(two.host, "Which day do you open?");
    for (const a of [one, two, other]) {
      await a.host.call("task_update", { client: CLIENT, task: a.task.id,
        status: "blocked", note: "Waiting." });
    }
    const first = (await marketingAsks(r.ports.store, CLIENT))
      .find((q) => q.words === Q)!;
    await marketingAskAnswer(r.ports.store, CLIENT, first.id, "Blue.");
    const state = async (id: string) => {
      const t = await r.ports.store.get(CLIENT, "task", id);
      return t.ok ? t.record.state : "gone";
    };
    expect(await state(one.task.id)).toBe("queued");
    expect(await state(two.task.id)).toBe("waiting-for-person");
    expect(await state(other.task.id)).toBe("waiting-for-person");
  });

  it("waits again where the work on the answer fails, with a go-on",
    async () => {
      let finishes = false;
      // the runner refuses the run: a failed run, as a crash is
      const r = await m2aRig({ script: (t) => !t.key?.startsWith("ask-")
        ? { calls: [] } : !finishes ? undefined : { calls: [] } });
      await ask((await asking(r)).host);
      const [open] = await marketingAsks(r.ports.store, CLIENT);
      await marketingAskAnswer(r.ports.store, CLIENT, open!.id, "Blue.");
      const walk = () => r.make().runClient({ client: CLIENT,
        period: PERIOD });
      for (let n = 0; n < 4; n += 1) await walk();
      const [again] = await marketingAsks(r.ports.store, CLIENT);
      expect(again).toMatchObject({ id: open!.id, to: "team",
        failed: true });
      expect(again!.words).toContain("the work on it failed");
      finishes = true;
      r.host.test.clock.advance(3_600_000);
      const at = await r.ports.clock.now();
      expect(await marketingAskGoOn(r.ports.store, CLIENT, open!.id,
        at.ok ? at.instant : "")).toBe(true);
      await walk();
      const t = await r.ports.store.get(CLIENT, "task", open!.id);
      expect(t.ok && t.record.state).toBe("done");
      expect(t.ok && t.record.todo).toContain("Blue.");
    });
});

const RAW = "Gate failed: art-director rejected v2 (run cap $0.40). "
  + "Send the logo.";

describe("a question for the client", () => {
  it("shows only the account manager's words", async () => {
    const r = await m2aRig();
    await ask((await asking(r)).host, RAW, "missing-input");
    const mine = async () => (await marketingAsks(r.ports.store,
      CLIENT))[0]!;
    expect((await mine()).say).toBeUndefined();
    const desk = await r.ports.store.get(CLIENT, "alarm",
      `talk-held/asked ${(await mine()).id}`);
    expect(desk.ok && desk.record.clientWords).not.toContain("Gate");
    const { host } = await runFor(r, "account-manager", "start",
      "escalation");
    const put = async (words: string, reply: object) => (await host.call(
      "alarm_answer", { client: CLIENT, kind: "talk-held",
        subject: `asked ${(await mine()).id}`,
        answer: { kind: "action", words, reply } })) as Ans;
    const own = { do: "own-reply" };
    expect((await put(RAW, own)).ok).toBe(false);
    expect((await put(`${RAW}\nArabic: ${RAW}`, own)).ok).toBe(false);
    expect((await mine()).say).toBeUndefined();
    const sent = await put("Could you send us your logo file?\n"
      + "Arabic: هل يمكنكم إرسال ملف الشعار؟", own);
    expect(sent.ok, sent.message).toBe(true);
    expect((await mine()).say).toMatchObject({
      en: "Could you send us your logo file?",
      ar: "هل يمكنكم إرسال ملف الشعار؟" });
  });
});
