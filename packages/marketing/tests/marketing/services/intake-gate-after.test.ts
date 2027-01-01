// After Approve, nothing a client sends is refused or lost: unpaid, the
// chat opens and the seat answers; paid, it is kept and our team reads it.
import { describe, expect, it } from "vitest";
import { marketingChatKey, marketingClientLine }
  from "@payroll/contract";
import { marketingAsks } from "../../../src/marketing";
import { CLIENT } from "./intake-chat-kit";
import { base, gateChat, ready, talk } from "./intake-gate-kit";

const HELD = { licence: "DED 4432" };
const FIRST = "Permit 88. Licence DED 4432.";
const MORE = "Please change our opening hours.";
const file = (name: string, text: string) =>
  ({ name, bytes: new TextEncoder().encode(text) });

async function approved(o: Parameters<typeof gateChat>[0] = {}) {
  const c = await gateChat(o);
  await c.say(FIRST, ready({ ...HELD, permits: "Permit 88" }));
  expect(await c.opens()).toBe(true);
  const pay = async () => {
    const made = await c.store.create(CLIENT, "signup-order", {
      id: "o-1", client: CLIENT, period: { start: "2026-12-01",
        end: "2026-12-31", days: 31 }, lines: [{ kind: "service",
        description: "Site", quantity: 1, unitFils: 100,
        netFils: 100 }], netFils: 100, grossFils: 100, state: "paid",
      notices: [], createdAt: "2026-12-01T08:00:00.000Z" } as never);
    expect(made.ok ? "" : made.message).toBe("");
  };
  const theirs = async () => (await c.record()).turns
    .filter((t) => t.from === "client").map((t) => t.text).join("\n");
  const late = async () => (await marketingAsks(c.store, CLIENT))
    .filter((a) => a.words.includes("after paying"));
  const upload = (words: string) =>
    c.h.chat.upload(CLIENT, [file("menu.txt", "Our menu.")], words);
  return { ...c, pay, theirs, late, upload };
}

describe("after Approve, unpaid", () => {
  it("words reopen the chat and the seat answers", async () => {
    const c = await approved();
    const r = await c.say(MORE, talk("Which days?"));
    expect(r.ok ? r.say : r.message).toContain("Which days?");
    expect((await c.record()).status).toBe("open");
    expect(await c.theirs()).toContain(MORE);
  });

  it("a file reopens the chat and is kept", async () => {
    const c = await approved();
    const r = await c.upload(MORE);
    expect(r.ok ? "" : r.message).toBe("");
    expect((await c.record()).status).toBe("open");
    expect((await c.record()).uploads.map((u) => u.name))
      .toContain("menu.txt");
    expect(await c.theirs()).toContain(MORE);
  });
});

describe("after Approve, paid", () => {
  const SAID = "Our team reads this";
  it.each(["words", "a file"])("%s: kept, one row, and told",
    async (how) => {
      const c = await approved();
      await c.pay();
      const r: any = how === "words" ? await c.say(MORE)
        : await c.upload(MORE);
      expect(r.ok ? r.say : r.message).toContain(SAID);
      expect((await c.record()).status).not.toBe("open");
      expect(await c.theirs()).toContain(MORE);
      expect(await c.late()).toHaveLength(1);
    });
});

describe("a page left at one press", () => {
  it("keeps a typed change, never a bare not-a-yes", async () => {
    const c = await approved();
    const key = "website";
    const had = await c.store.get(CLIENT, "intake-chat", key);
    const now = had.ok ? had : await c.store.list(CLIENT, "intake-chat")
      .then((l: any) => l.records[0]);
    await c.store.replace(CLIENT, "intake-chat", { ...now.record,
      review: { ...now.record.review!, print: "0".repeat(64) } },
    now.version);
    const r: any = await c.h.chat.confirm(CLIENT, MORE);
    expect(r.code).not.toBe("not-a-yes");
    expect(await c.theirs()).toContain(MORE);
  });
});

describe("approving", () => {
  it("answers yes to both of two equal presses", async () => {
    const c = await gateChat();
    await c.say(FIRST, ready({ ...HELD, permits: "Permit 88" }));
    const both = await Promise.all([c.h.chat.approve(CLIENT),
      c.h.chat.approve(CLIENT)]);
    expect(both.map((r) => r.ok)).toEqual([true, true]);
    expect((await c.h.chat.approve(CLIENT)).ok).toBe(true);
  });

  it("never shows a client our own internal words", async () => {
    const c = await gateChat();
    await c.say("Hello.", talk("What do you do?"));
    const r = await c.h.chat.handOver(CLIENT);
    expect(r.ok ? "" : r.message)
      .not.toMatch(/required answers|not ready:|logoFiles/);
  });

  it("filing a dead run's file at Approve runs the turn on", async () => {
    const c = await gateChat();
    await c.say(FIRST, ready({ ...HELD, permits: "Permit 88" }));
    const had: any = await c.store.list(CLIENT, "intake-chat");
    const { record, version } = had.records[0];
    await c.store.replace(CLIENT, "intake-chat", { ...record,
      uploads: [{ name: "old.txt", ref: "evidence/old.txt", read: false,
        summary: "", at: "2026-01-01T00:00:00.000Z",
        reading: "2026-01-01T00:00:00.000Z" }] } as never, version);
    const before = (await c.record()).turns.length;
    await c.h.chat.approve(CLIENT);
    const after = (await c.record()).turns.slice(before);
    expect(after.some((t) => t.from === "agent"
      && t.text.startsWith("Noted"))).toBe(true);
  });
});

describe("files and the client's language", () => {
  it("too many files: the words are kept, the files refused",
    async () => {
      const c = await gateChat();
      const many = Array.from({ length: 41 }, (_, i) =>
        file(`f${i}.txt`, `${i}`));
      const r: any = await c.h.chat.upload(CLIENT, many, MORE);
      expect(r.code).toBe("too-many");
      expect(r.message).toContain("kept your message");
      const st = await c.record();
      expect(st.turns.map((t) => t.text).join("\n")).toContain(MORE);
      expect(st.uploads).toHaveLength(0);
    });

  it("tells an Arabic writer of a secret file in Arabic", async () => {
    const line = marketingClientLine("app-client-chat.file-secret",
      { name: "keys.txt" });
    const c = await gateChat({ read: (async () => ({ ok: true,
      text: "password: hunter2!A9" })) as never });
    const r: any = await c.h.chat.upload(CLIENT,
      [file("keys.txt", "x")], "هذا هو الملف");
    expect(r.message).toBe(line.ar);
  });
});

describe("words, a file and Approve at once", () => {
  it("answers kept words as kept", async () => {
    const c = await gateChat();
    const write = c.store.transaction.bind(c.store);
    let armed = true;
    // another act lands just before the seat's answer is written
    c.store.transaction = (async (...a: Parameters<typeof write>) => {
      const now = await c.record();
      if (armed && now.turns.at(-1)?.text.startsWith("Late hours")) {
        armed = false;
        const key = marketingChatKey(CLIENT, "website");
        const was = await c.store.get(CLIENT, "intake-chat", key);
        if (was.ok) {
          await c.store.replace(CLIENT, "intake-chat",
            { ...was.record, notice: "moved" }, was.version);
        }
      }
      return write(...a);
    }) as never;
    const r = await c.say("Late hours on Friday.");
    expect(r.ok ? "" : r.message).toBe("");
    expect(armed).toBe(false);
  });
});

