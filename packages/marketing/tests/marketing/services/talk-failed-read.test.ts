// A failed store read is never an answer: a ruling is not acted on over
// it, and a talk whose task cannot be read or is gone is told and asked
// again, never left to lie.
import { marketingHeldOver }
  from "../../../src/marketing/services/talks-held";
import { marketingUnreadTell }
  from "../../../src/marketing/services/talks-read";
import { describe, expect, it } from "vitest";
import { marketingTalkHold } from "../../../src/marketing";
import { marketingTalksTakeUp } from
  "../../../src/marketing/services/talks-take-up";
import {
  CLIENT, m2aRig, runFor, submission, walkAll,
} from "./m2a-kit";
import { laterBy } from "./talk-hour-kit";
import { rule } from "./refused-kit";
import { answer, asked, close, talkOf, type Rig } from "./talk-kit";

const TO = "marketing-strategist";
const NOW = "2026-12-20T09:00:00.000Z";
const rows = async (r: Rig) => {
  const l = await r.ports.store.list(CLIENT, "alarm");
  return l.ok ? l.records.map((x) => x.record.subject) : [];
};

/** A document talk ruled not to stand, one side yet to confirm. */
async function ruled() {
  const r = await m2aRig();
  const h = await runFor(r, TO, "start", "research-dossier");
  await h.host.call("artifact_submit",
    submission("research-dossier", 1, "draft"));
  const { id } = await asked(r, { artifact: "research-dossier",
    version: 1 });
  await answer(r, id, TO, "It reads well.");
  for (let n = 1; n <= 3 && !(await talkOf(r, id)).ruler; n += 1) {
    await close(r, id, "copywriter", false, `Not yet ${n}.`);
    if (!(await talkOf(r, id)).ruler) await answer(r, id, TO, `A${n}.`);
  }
  await rule(r, id, (await talkOf(r, id)).ruler!, { stands: false });
  await close(r, id, "copywriter", true);
  return { r, id };
}

/** The documents, or `of` another kind, cannot be listed, `times` times. */
function failing(r: Rig, times: number, of = "document") {
  let left = times;
  const real = r.ports.store.transaction.bind(r.ports.store);
  r.ports.store.transaction = ((c: string, fn: (tx: unknown) => never) =>
    real(c, (tx) => fn(new Proxy(tx, { get: (o, k) => k !== "list"
      ? Reflect.get(o, k)
      : (cl: string, what: string, f: never) => what === of
        && left > 0 ? (left -= 1, Promise.resolve({ ok: false,
          code: "store-failed", message: "down" }))
        : o.list(cl, what as never, f) })))) as never;
}

describe("the documents cannot be listed", () => {
  it.each([1, 3])("%i times: not acted, then placed", async (times) => {
    const { r, id } = await ruled();
    failing(r, times);
    for (let n = 0; n < times; n += 1) {
      expect((await close(r, id, TO, true)).ok).toBe(false);
      expect((await talkOf(r, id)).acted).toBeUndefined();
    }
    expect((await close(r, id, TO, true)).ok).toBe(true);
    expect((await talkOf(r, id)).acted).toBeUndefined();
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toContain(id);
  });
  it("for ever: held, and the account manager is told", async () => {
    const { r, id } = await ruled();
    failing(r, 1000);
    for (let n = 0; n < 3; n += 1) await close(r, id, TO, true);
    // three turns at the task, each when the seat is next due
    for (let n = 0; n < 3; n += 1) {
      await walkAll(r, {}, false);
      await laterBy(r);
    }
    expect((await talkOf(r, id)).acted).toBeUndefined();
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toContain(id);
    // one cause, one open row: the talk's, naming what cannot be read
    const open = async () => {
      const l = await r.ports.store.list(CLIENT, "alarm",
        (a) => !a.closedAt && !a.answer);
      return l.ok ? l.records.map((x) => x.record) : [];
    };
    const [one, ...more] = await open();
    expect(more).toEqual([]);
    expect(one!.subject).toBe(`talk ${id}`);
    expect(one!.figures).toContain("the document records could not be read");
    // the talk's row ends, the documents still unread: theirs stands
    await marketingHeldOver(r.ports.store, CLIENT, `talk ${id}`, "ended",
      "2026-12-06T10:00:00.000Z");
    await marketingUnreadTell(r.ports.store, CLIENT,
      "2026-12-06T10:00:00.000Z");
    expect((await open()).map((a) => a.subject))
      .toEqual(["unread the document records"]);
  });
});

describe("the talks cannot be listed as the new version is filed", () => {
  it("once: nothing is filed, and filing again is read", async () => {
    const { r, id } = await ruled();
    await close(r, id, TO, true);
    const redo = await runFor(r, TO, "start", "research-dossier", 2);
    const file = () => redo.host.call("artifact_submit",
      submission("research-dossier", 2, "draft")) as
      Promise<{ ok: boolean }>;
    failing(r, 1, "consult");
    expect((await file()).ok).toBe(false);
    expect((await talkOf(r, id)).acted).toBeUndefined();
    expect((await file()).ok).toBe(true);
    expect((await close(r, id, "copywriter", true)).ok).toBe(true);
    expect((await talkOf(r, id)).acted).toBeDefined();
  });
});

describe("a waiting talk whose task", () => {
  it("cannot be read is told once", async () => {
    const r = await m2aRig();
    const { id } = await asked(r);
    const was = (await talkOf(r, id)).consultTask;
    const get = r.ports.store.get.bind(r.ports.store);
    r.ports.store.get = ((c: string, what: never, key: string) =>
      key === was ? Promise.resolve({ ok: false, code: "store-failed",
        message: "down" }) : get(c, what, key)) as never;
    for (let n = 0; n < 3; n += 1) {
      await marketingTalksTakeUp(r.ports.store, CLIENT, NOW);
    }
    expect(await rows(r)).toEqual([`talk ${id}`]);
  });
  it("is gone is told and asked again on a new task", async () => {
    const r = await m2aRig();
    const { id } = await asked(r);
    const got = await r.ports.store.get(CLIENT, "consult", id);
    if (!got.ok) throw new Error(got.message);
    await r.ports.store.replace(CLIENT, "consult",
      { ...got.record, consultTask: "gone-task" }, got.version);
    await marketingTalksTakeUp(r.ports.store, CLIENT, NOW);
    expect(await rows(r)).toEqual([`talk ${id}`]);
    const now = (await talkOf(r, id)).consultTask;
    const task = await r.ports.store.get(CLIENT, "task", now);
    expect(task.ok && task.record.state).toBe("queued");
  });
});

describe("the row closes by itself", () => {
  const open = async (r: Rig) => {
    const l = await r.ports.store.list(CLIENT, "alarm");
    return (l.ok ? l.records.map((x) => x.record) : [])
      .filter((a) => !a.closedAt).map((a) => a.subject);
  };
  const finish = async (r: Rig, id: string) => {
    const t = await talkOf(r, id);
    await answer(r, id, t.to, "Here is the answer.");
    await close(r, id, t.asker, true);
    await marketingTalksTakeUp(r.ports.store, CLIENT, NOW);
    await walkAll(r, {}, false);
  };
  it("after an unreadable task is read and the talk ends", async () => {
    const r = await m2aRig();
    const { id } = await asked(r);
    const was = (await talkOf(r, id)).consultTask;
    const get = r.ports.store.get.bind(r.ports.store);
    let down = true;
    r.ports.store.get = ((c: string, what: never, key: string) =>
      down && key === was ? Promise.resolve({ ok: false,
        code: "store-failed", message: "x" })
        : get(c, what, key)) as never;
    await marketingTalksTakeUp(r.ports.store, CLIENT, NOW);
    down = false;
    await finish(r, id);
    expect(await open(r)).toEqual([]);
  });
});
