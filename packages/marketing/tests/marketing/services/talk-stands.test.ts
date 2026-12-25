// A manager's ruling says whether the work stands. One that does not
// holds the order until the maker has acted on it.
import { describe, expect, it } from "vitest";
import { marketingTalkHold } from "../../../src/marketing";
import { marketingConsultSteps } from "../../../src/marketing";
import { marketingOk } from "../../../src/marketing/ports";
import { marketingActFiled } from
  "../../../src/marketing/services/talks-acted";
import { marketingTalksOwed } from
  "../../../src/marketing/services/talks-unclosed";
import { CLIENT, m2aRig, PERIOD, runFor, submission,
  walkAll } from "./m2a-kit";
import { asked, answer, call, close, moveOf, talkOf, type Ans, type Rig }
  from "./talk-kit";

const TO = "marketing-strategist";
const hold = (r: Rig) => marketingTalkHold(r.ports.store, CLIENT);

/** A consult taken up to the manager; its id and the ruler's host. */
async function up() {
  const r = await m2aRig();
  const { id } = await asked(r);
  await answer(r, id, TO, "Warm.");
  for (let n = 1; n <= 3 && !(await talkOf(r, id)).ruler; n += 1) {
    await close(r, id, "copywriter", false, `Not yet ${n}.`);
    if (!(await talkOf(r, id)).ruler) await answer(r, id, TO, `A${n}.`);
  }
  const ruler = (await talkOf(r, id)).ruler!;
  return { r, id, ruler };
}
const rule = async (r: Rig, id: string, by: string, more: object) =>
  call((await moveOf(r, id, by)).host, "consult_answer",
    { consult: id, answer: "Say the price.", ...more });
/** The ruling confirmed by both sides. */
const settled = async (r: Rig, id: string) => {
  await close(r, id, "copywriter", true);
  await close(r, id, TO, true);
};

/** A document of the colleague's, disputed and ruled not to stand. */
async function refused() {
  const r = await m2aRig();
  const h = await runFor(r, "marketing-strategist", "start",
    "research-dossier");
  const sent = await h.host.call("artifact_submit",
    submission("research-dossier", 1, "draft")) as Ans;
  expect(sent.ok, sent.message).toBe(true);
  const { id } = await asked(r, { artifact: "research-dossier",
    version: 1 });
  await answer(r, id, TO, "It reads well.");
  for (let n = 1; n <= 3 && !(await talkOf(r, id)).ruler; n += 1) {
    await close(r, id, "copywriter", false, `Not yet ${n}.`);
    if (!(await talkOf(r, id)).ruler) await answer(r, id, TO, `A${n}.`);
  }
  const ruler = (await talkOf(r, id)).ruler!;
  expect((await rule(r, id, ruler, { stands: false })).ok).toBe(true);
  await settled(r, id);
  return { r, id };
}

describe("a ruling in the app says whether the work stands", () => {
  it("is refused without the flag, naming the shape", async () => {
    const { r, id, ruler } = await up();
    const a = await rule(r, id, ruler, {});
    expect(a.ok).toBe(false);
    expect(a.message).toContain('"stands": true or false');
    expect((await talkOf(r, id)).turns.map((x) => x.kind))
      .not.toContain("ruling");
  });
  it("takes the flag from the manager only", async () => {
    const r = await m2aRig();
    const { id } = await asked(r);
    const a = await rule(r, id, TO, { stands: true });
    expect(a.ok).toBe(false);
  });
  it("that the work stands lets go once both confirm", async () => {
    const { r, id, ruler } = await up();
    expect((await rule(r, id, ruler, { stands: true })).ok).toBe(true);
    await settled(r, id);
    expect(await hold(r)).toBeNull();
  });
  // no work of the maker's to redo: the manager's words are the answer
  it("that it does not, on a question, is the answer and closes it",
    async () => {
      const { r, id, ruler } = await up();
      const task = async () => {
        const t = await talkOf(r, id);
        return Promise.all([t.askerTask, t.consultTask].map(async (k) => {
          const got = await r.ports.store.get(CLIENT, "task", k);
          return got.ok ? got.record.todo : "";
        }));
      };
      const asks = await moveOf(r, id, ruler);
      expect(asks.task.todo).toContain("stand alone");
      expect((await rule(r, id, ruler, { stands: false })).ok).toBe(true);
      for (const todo of await task()) {
        expect(todo).toContain("Say the price.");
      }
      await settled(r, id);
      expect(await hold(r)).toBeNull();
      expect((await talkOf(r, id)).turns.at(-1)).toMatchObject({
        kind: "event", text: "The ruling is the answer." });
    });
  it("that is not clear is asked back, answered in full and confirmed",
    async () => {
      const { r, id, ruler } = await up();
      await rule(r, id, ruler, { stands: false });
      const q = await close(r, id, TO, false, "Which price?");
      expect(q.ok, q.message).toBe(true);
      expect((await talkOf(r, id)).turns.at(-1))
        .toMatchObject({ by: TO, kind: "again", text: "Which price?" });
      const again = await rule(r, id, ruler,
        { stands: false, answer: "Say AED 40." });
      expect(again.ok, again.message).toBe(true);
      await settled(r, id);
      expect((await talkOf(r, id)).state).toBe("confirmed");
      expect(await hold(r)).toBeNull();
    });
  it("on a document is met by its next version, filed in the walk",
    async () => {
      const { r, id } = await refused();
      const t = await talkOf(r, id);
      const steps = await marketingConsultSteps(r.ports.store, CLIENT,
        PERIOD);
      expect(steps).toContainEqual(expect.objectContaining({
        kind: "submit", artifact: "research-dossier", version: 1, by: TO,
        task: t.consultTask }));
      const task = await r.ports.store.get(CLIENT, "task", t.consultTask);
      if (!task.ok) throw new Error(task.message);
      const owed = await marketingTalksOwed(r.ports.store, task.record);
      expect(owed.map((c) => c.id)).toContain(id);
      // words on that task are refused, and the account manager told
      const word = await rule(r, id, TO, { answer: "I refuse." });
      expect(word.ok).toBe(false);
      const told = await r.ports.store.list(CLIENT, "alarm");
      expect(told.ok && told.records.map((x) => x.record.subject))
        .toContain(`act ${t.consultTask}`);
      // the walk runs it; the asker has yet to read the new version
      await walkAll(r, {}, false);
      expect((await talkOf(r, id)).turns.map((x) => x.text).join())
        .toContain("version 2 of research-dossier");
      expect((await talkOf(r, id)).acted).toBeUndefined();
      expect(await hold(r)).toContain("copywriter to read");
      const read = await moveOf(r, id, "copywriter");
      expect(read.task.todo).toContain("version 2 of research-dossier");
      // and the walk runs that task: it is not left to be found
      expect(await marketingConsultSteps(r.ports.store, CLIENT, PERIOD))
        .toContainEqual(expect.objectContaining(
          { by: "copywriter", task: read.task.id }));
      expect((await close(r, id, "copywriter", true)).ok).toBe(true);
      expect((await talkOf(r, id)).acted).toBeDefined();
      expect(await hold(r)).toBeNull();
    });
  it("that the asker does not accept goes back to the maker", async () => {
    const { r, id } = await refused();
    await walkAll(r, {}, false);
    const no = await close(r, id, "copywriter", false,
      "The price is still missing.");
    expect(no.ok, no.message).toBe(true);
    expect((await talkOf(r, id)).acted).toBeUndefined();
    const made = await moveOf(r, id, TO);
    expect(made.task).toMatchObject({ artifact: "research-dossier",
      version: 2 });
  });
  it("is not read by the maker who filed it", async () => {
    const { r, id } = await refused();
    await walkAll(r, {}, false);
    const own = await close(r, id, TO, true, "It does it.");
    expect(own.ok).toBe(false);
    expect((await talkOf(r, id)).acted).toBeUndefined();
    expect((await talkOf(r, id)).turns.map((x) => x.text))
      .not.toContain("It does it.");
  });
  // every try is a paid run: they end, and a person is told
  // every try is a paid run: they end, and a person is told
  it("is made again no more often than there are rounds", async () => {
    const { r, id } = await refused();
    const made = async () => {
      const l = await r.ports.store.list(CLIENT, "task",
        (x) => x.agent === TO && x.todo.includes("does not stand"));
      if (!l.ok) throw new Error(l.message);
      return l.records.length;
    };
    const no = async (n: number) => {
      await walkAll(r, {}, false);
      const a = await close(r, id, "copywriter", false, `Missing ${n}.`);
      expect(a.ok, a.message).toBe(true);
    };
    await no(1);
    await no(2);
    expect(await made()).toBe(3);
    await no(3);
    expect(await made()).toBe(3);
    const told = await r.ports.store.list(CLIENT, "alarm");
    expect(told.ok && told.records.map((x) => x.record.subject))
      .toContain(`act ${(await talkOf(r, id)).consultTask}`);
  });
  it("is read on its own where the question went to several", async () => {
    const { r, id } = await refused();
    await walkAll(r, {}, false);
    const got = await r.ports.store.get(CLIENT, "consult", id);
    if (!got.ok) throw new Error(got.message);
    const part = { ...got.record, group: "g1" };
    const put = await r.ports.store.replace(CLIENT, "consult", part,
      got.version);
    expect(put.ok).toBe(true);
    const other = await r.ports.store.create(CLIENT, "consult",
      { ...part, id: "other-part", n: part.n + 1, stands: true });
    expect(other.ok, other.ok ? "" : other.message).toBe(true);
    const a = await close(r, id, "copywriter", true);
    expect(a.ok, a.message).toBe(true);
    expect((await talkOf(r, id)).acted).toBeDefined();
  });
  it("tells the account manager when the task is cancelled, and places "
    + "it again on the answer", async () => {
    const { r, id } = await refused();
    const first = (await talkOf(r, id)).consultTask;
    const pm = await runFor(r, "project-manager", "start", "project-plan");
    const c = await call(pm.host, "task_update",
      { task: first, status: "cancelled", note: "Not this week." });
    expect(c.ok, c.message).toBe(true);
    const subject = `act ${first}`;
    const alarms = await r.ports.store.list(CLIENT, "alarm");
    expect(alarms.ok && alarms.records.map((a) => a.record.subject))
      .toContain(subject);
    expect(await hold(r)).not.toBeNull();
    const am = await runFor(r, "account-manager", "start",
      "client-update");
    const a = await call(am.host, "alarm_answer", { kind: "talk-held",
      subject, answer: { kind: "action", words: "Placed again today." } });
    expect(a.ok, a.message).toBe(true);
    const next = (await talkOf(r, id)).consultTask;
    expect(next).not.toBe(first);
    const task = await r.ports.store.get(CLIENT, "task", next);
    expect(task.ok && task.record.state).toBe("queued");
  });
  it("is met only by a newer version of that document", async () => {
    const { r, id } = await refused();
    const next = async (artifact: string, version: number) => {
      const ok = await r.ports.store.transaction(CLIENT, async (tx) =>
        marketingOk({ done: await marketingActFiled(tx, CLIENT,
          { artifact, version, author: TO } as never, undefined,
          { now: "2026-12-06T10:00:00.000Z", period: PERIOD }) }));
      expect(ok.ok).toBe(true);
      return (await talkOf(r, id)).turns.map((x) => x.text)
        .find((x) => x.startsWith("filed for the asker"));
    };
    expect(await next("marketing-strategy", 2)).toBeUndefined();
    expect(await next("research-dossier", 1)).toBeUndefined();
    expect(await next("research-dossier", 2)).toBeDefined();
  });
});
