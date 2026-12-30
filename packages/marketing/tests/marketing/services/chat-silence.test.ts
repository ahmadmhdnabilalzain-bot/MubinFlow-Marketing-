// A silent seat or a refused key in the intake chat: no try, the words
// and files stay, one row at the third silence (at once for a key), the
// row closes when the answer comes. Stand-in seats only.
import { describe, expect, it } from "vitest";
import { marketingIntakeChat } from "../../../src/marketing";
import { t9Rig } from "./t9-kit";
import { CLIENT, scriptedWith, verdicts, YES } from "./intake-chat-kit";

const silent = () => Object.assign(new Error("no answer"),
  { noAnswer: true });
const refusedKey = () => Object.assign(new Error("refused"),
  { account: true });
const PNG = [{ name: "shop.png", bytes: new Uint8Array([1, 2, 3]) }];

async function world(looker?: () => Promise<never> | Promise<unknown>) {
  const r = await t9Rig({});
  const down: { err: (() => Error) | null } = { err: null };
  const s = scriptedWith(false, () => {
    if (down.err) throw down.err();
    return { say: "Hello." };
  });
  const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent,
    reviewer: verdicts(YES).reviewer,
    ...(looker ? { looker: looker as never } : {}) });
  await chat.start({ client: CLIENT, order: "o1", service: "website" });
  const rows = async () => {
    const l = await r.ports.store.list(CLIENT, "alarm",
      (a) => a.subject === "chat intake/website silent");
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  const state = async () => {
    const g = await chat.state(CLIENT);
    if (!g.ok) throw new Error(g.message);
    return g.record;
  };
  return { chat, down, rows, state, seen: s.seen };
}

describe("a silent intake agent", () => {
  it("keeps the words, says agent-silent, one row at the third", async () => {
    const w = await world();
    w.down.err = silent;
    const a = await w.chat.reply(CLIENT, "No old logo.");
    expect(a).toMatchObject({ ok: false, code: "agent-silent" });
    await w.chat.resume(CLIENT);
    expect(await w.rows()).toEqual([]);
    await w.chat.resume(CLIENT);
    expect(await w.rows()).toHaveLength(1);
    await w.chat.resume(CLIENT);
    expect(await w.rows()).toHaveLength(1);
    const t = (await w.state()).turns.map((x) => x.text);
    expect(t.filter((x) => x === "No old logo.")).toHaveLength(1);
  });

  it("the answer comes in order and the row closes", async () => {
    const w = await world();
    w.down.err = silent;
    await w.chat.reply(CLIENT, "First.");
    await w.chat.reply(CLIENT, "Second.");
    await w.chat.resume(CLIENT);
    w.down.err = null;
    expect((await w.chat.resume(CLIENT)).ok).toBe(true);
    const got = (await w.state()).turns.map((x) => x.text);
    expect(got.at(-1)).toBe("Hello.");
    expect(got.indexOf("First.")).toBeLessThan(got.indexOf("Second."));
    expect((await w.rows())[0]!.closedAt).toBeDefined();
    expect((await w.state()).silences).toBeUndefined();
  });

  it("a refused key is told at once", async () => {
    const w = await world();
    w.down.err = refusedKey;
    const a = await w.chat.reply(CLIENT, "Hello?");
    expect(a).toMatchObject({ ok: false, code: "agent-account" });
    expect(await w.rows()).toHaveLength(1);
  });
});

describe("a silent picture looker", () => {
  const look = { shows: "a shop front", own: true, sharp: true,
    privateData: false };

  it("the file waits, and is looked at again", async () => {
    let up = false;
    const w = await world(async () => {
      if (!up) throw silent();
      return look;
    });
    const a = await w.chat.upload(CLIENT, PNG);
    expect(a).toMatchObject({ ok: false, code: "agent-silent" });
    let f = (await w.state()).uploads[0]!;
    expect(f).toMatchObject({ waiting: true, read: false, summary: "" });
    expect(JSON.stringify((await w.state()).turns))
      .not.toContain("could not be read");
    up = true;
    const again = await w.chat.resume(CLIENT);
    expect(again).toMatchObject({ ok: true });
    f = (await w.state()).uploads[0]!;
    expect(f.waiting).toBeUndefined();
    expect(f).toMatchObject({ read: true });
    expect(f.summary).toContain("a shop front");
  });

  it("a looker that fails for good keeps today's words", async () => {
    const w = await world(async () => { throw new Error("bad file"); });
    expect((await w.chat.upload(CLIENT, PNG)).ok).toBe(true);
    expect(JSON.stringify((await w.state()).turns))
      .toContain("could not be read");
  });
});
