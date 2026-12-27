// What each answer of our team does, on the real store and sender.
import { describe, expect, it } from "vitest";
import {
  marketingFilmWords, marketingAnswerAlarm,
} from "@payroll/marketing/marketing";
import { filmWorld, KEY, WHO } from "./film-watched-kit";
import { marketingEnsureTask }
  from "../../marketing/src/marketing/services/orchestrator-tasks";

const DAY1 = "2026-12-07T09:00:00.000Z";
const NEAR = "2026-12-12T12:00:00.000Z";
const AFTER = "2026-12-12T16:00:00.000Z";
const LATE = "2026-12-13T09:00:00.000Z";
const WHY = "the pour is out of focus";

async function held() {
  const w = await filmWorld();
  await w.post();
  await w.shown();
  await w.pass(DAY1);
  return w;
}

describe("watched, goes on", () => {
  it("keeps who, when, the version and the file", async () => {
    const w = await held();
    await w.answer("goes-on");
    expect(await w.rows("film-watch")).toMatchObject([{ version: 1,
      piece: KEY, verdict: "goes-on", by: WHO, at: DAY1,
      file: `${w.client}/media/${"1".repeat(24)}.mp4` }]);
    await w.post();
    expect(await w.items()).toEqual([]);
  });

  it("is sent once though the sender restarts before the date",
    async () => {
      const w = await held();
      await w.answer("goes-on");
      w.restart();
      await w.pass(NEAR);
      w.restart();
      await w.pass(AFTER);
      w.restart();
      await w.pass(LATE);
      expect(await w.sent()).toBe(1);
    });

  it("of one version does not pass the next", async () => {
    const w = await held();
    await w.answer("goes-on");
    await w.remake(2);
    await w.pass(NEAR);
    expect(await w.items()).toMatchObject([{ version: 2 }]);
    await w.pass(AFTER);
    expect(await w.sent()).toBe(0);
  });

  it("of the next version sends that one, once", async () => {
    const w = await held();
    await w.answer("goes-on");
    await w.remake(2);
    await w.post();
    await w.shown();
    expect(await w.answer("goes-on")).toBe("ok");
    await w.pass("2026-12-09T12:00:00.000Z");
    await w.pass(AFTER);
    expect(await w.sent()).toBe(1);
  });

  it("after the date sends nothing: expired, the client told", async () => {
    const w = await held();
    w.clock.set(LATE);
    expect(await w.answer("goes-on")).toBe("ok");
    await w.pass(LATE);
    await w.pass("2026-12-14T09:00:00.000Z");
    expect(await w.sent()).toBe(0);
    expect((await w.actions())[0]).toMatchObject({ state: "cancelled",
      answerData: { code: "expired" } });
    expect((await w.rows("alarm")).map((a) => a.subject)).toEqual([
      `send ${(await w.actions())[0]!.id}`]);
    expect((await w.told()).filter((i) =>
      i.refersTo.includes("expired"))).toHaveLength(1);
    expect(await w.items()).toEqual([]);
  });

  it("long after it, keeps one row and one item until then", async () => {
    const w = await held();
    await w.pass("2027-01-06T09:00:00.000Z");
    expect(await w.items()).toHaveLength(1);
    expect(await w.answer("goes-on")).toBe("ok");
    await w.pass("2027-01-06T10:00:00.000Z");
    expect(await w.sent()).toBe(0);
    expect(await w.items()).toEqual([]);
    expect(await w.rows("alarm")).toHaveLength(1);
  });
});

describe("a held film never stays without an item", () => {
  it("is open again after its action was away a moment", async () => {
    const w = await held();
    const a = await w.open();
    const state = async (to: string) => {
      const got: any = await w.s.get(w.client, "action", a.id);
      await w.s.replace(w.client, "action",
        { ...got.record, state: to } as never, got.version)
        .then((r: any) => { if (!r.ok) throw new Error(r.message); });
      await w.post();
    };
    await state("cancelled");
    expect(await w.items()).toEqual([]);
    await state("held");
    expect(await w.items()).toHaveLength(1);
  });

  it("is not held by a render nobody released", async () => {
    const w = await held();
    expect(await w.answer("goes-on")).toBe("ok");
    await w.final(2);
    await w.pass(NEAR);
    await w.pass(AFTER);
    expect(await w.sent()).toBe(1);
  });

  it("can be watched though a newer render waits", async () => {
    const w = await held();
    await w.final(2);
    await w.post();
    expect(await w.answer("goes-on")).toBe("ok");
    await w.pass(AFTER);
    expect(await w.sent()).toBe(1);
  });
});

describe("a second press, two at once, a stale page", () => {
  it("does nothing", async () => {
    const w = await held();
    const stale = (await w.items())[0];
    const both = await Promise.all([w.answer("goes-on"),
      w.answer("not-good", WHY)]);
    expect(both.sort()).toEqual(["moved", "ok"]);
    await w.post();
    expect(await w.rows("film-watch")).toHaveLength(1);
    await w.remake(2);
    await w.post();
    expect(await w.answer("goes-on", undefined, { action: stale.piece,
      version: stale.version, file: stale.file })).toBe("moved");
  });

  it("needs words for not good", async () => {
    const w = await held();
    expect(await w.answer("not-good", "  ")).toBe("no-words");
    expect(await w.rows("film-watch")).toEqual([]);
  });
});

describe("the client's own yes", () => {
  it("counts as watched, and stands if taken back", async () => {
    const w = await held();
    const a = await w.open();
    const got: any = await w.s.get(w.client, "action", a.id);
    await w.s.replace(w.client, "action", { ...got.record, state: "stored",
      allowedBy: { by: "person", release: a.id } } as never, got.version);
    await w.post();
    expect(await w.rows("film-watch")).toMatchObject([{ verdict: "goes-on",
      by: { userId: "client" } }]);
    expect(await w.items()).toEqual([]);
  });
});

const videoDoc = async (w: Awaited<ReturnType<typeof held>>, v: number) =>
  (await w.rows("document")).find((d) => d.envelope.artifact
    === "video-deliverable" && d.envelope.version === v);

/** Everything a client can read of us. */
const clientSees = async (w: Awaited<ReturnType<typeof held>>) =>
  JSON.stringify([await w.told(), await w.rows("action"),
    await w.rows("post"), (await w.rows("alarm")).map((a) => a.clientWords),
    await w.rows("document")]);

describe("not good", () => {
  it("takes it back to its maker with the words", async () => {
    const w = await held();
    expect(await w.answer("not-good", WHY)).toBe("ok");
    expect((await videoDoc(w, 1)).envelope.status)
      .toBe("changes-requested");
    await w.pass(AFTER);
    expect(await w.sent()).toBe(0);
    expect((await w.actions())[0]!.state).toBe("cancelled");
    const back = await marketingFilmWords(w.s as never, w.client,
      { kind: "submit", artifact: "video-deliverable", version: 1,
        key: KEY }, { notes: [] });
    expect(back!.notes.join()).toContain(WHY);
    expect(await clientSees(w)).not.toContain(WHY);
    expect(await w.items()).toEqual([]);
  });

  it("puts the words in the maker's task", async () => {
    const w = await held();
    await w.answer("not-good", WHY);
    const docs = await w.rows("document");
    await marketingEnsureTask(w.s as never, w.client, { kind: "submit",
      artifact: "video-deliverable", version: 1, key: KEY,
      by: "film-editor", period: "2026-12-01-31d" } as never,
    { docs, period: "2026-12-01-31d", major: false, level: 1 } as never,
    w.clock.peek());
    expect((await w.rows("action")).length).toBe(1);
    const tasks = await w.s.list(w.client, "task");
    const todo = tasks.ok ? tasks.records.map((t) => t.record.todo) : [];
    expect(todo.join()).toContain(`watched the film and said: ${WHY}`);
  });

  it("the new version is unwatched again", async () => {
    const w = await held();
    await w.answer("not-good", WHY);
    await w.remake(2);
    await w.pass(NEAR);
    expect(await w.items()).toMatchObject([{ version: 2 }]);
    expect((await w.open()).allowedBy.by).toBe("awaiting");
    await w.pass(AFTER);
    expect(await w.sent()).toBe(0);
  });
});

async function twice() {
  const w = await held();
  await w.answer("not-good", WHY);
  await w.remake(2);
  await w.post();
  expect(await w.answer("not-good", "still soft")).toBe("ok");
  await w.post();
  const row = async () => (await w.rows("alarm"))
    .find((a) => a.subject.startsWith("film "));
  const press = async (p: "goOn" | "settled" | "stop") => {
    const r = await row();
    const said = { kind: "action" as const, words: "Spoke to the editor.",
      ...(p === "goOn" ? { goOn: true as const }
        : p === "settled" ? { settled: true as const }
          : { kind: "reason" as const, reply: { do: "stop" as const } }) };
    return marketingAnswerAlarm(w.s as never, w.client, "talk-held",
      r.subject, w.clock.peek(), "account-manager", said);
  };
  return { w, row, press };
}

describe("not good a second time", () => {
  it("buys no round: one open row holds the film", async () => {
    const { w, row } = await twice();
    expect((await videoDoc(w, 2)).envelope.status).toBe("released");
    expect(await row()).toMatchObject({ words: "still soft" });
    expect((await row()).closedAt).toBeUndefined();
    expect(await w.items()).toEqual([]);
    await w.pass(AFTER);
    expect(await w.sent()).toBe(0);
    expect(await clientSees(w)).not.toContain("still soft");
  });

  it("goOn buys exactly one more, once", async () => {
    const { w, row, press } = await twice();
    expect((await press("goOn")).ok).toBe(true);
    await w.post();
    expect((await videoDoc(w, 2)).envelope.status)
      .toBe("changes-requested");
    expect((await row()).closedAt).toBeDefined();
    await w.post();
    expect((await w.rows("alarm")).filter((a) =>
      a.subject.startsWith("film "))).toHaveLength(1);
  });

  it("settled leaves the piece out", async () => {
    const { w, row, press } = await twice();
    expect((await press("settled")).ok).toBe(true);
    await w.pass(AFTER);
    expect((await row()).closedAt).toBeDefined();
    expect((await videoDoc(w, 2)).envelope.status).toBe("released");
    expect(await w.sent()).toBe(0);
    expect(await w.items()).toEqual([]);
  });

  it("stop keeps it held, the row open", async () => {
    const { w, row, press } = await twice();
    expect((await press("stop")).ok).toBe(true);
    await w.pass(AFTER);
    expect((await row()).closedAt).toBeUndefined();
    expect(await w.sent()).toBe(0);
  });
});
