// A file the client sent is on the record before anything reads it, is
// never lost or overwritten, and no yes is given while one is unread.
import { describe, expect, it } from "vitest";
import { marketingAsks } from "../../../src/marketing";
import { CLIENT } from "./intake-chat-kit";
import { gateChat, ready, talk } from "./intake-gate-kit";

const bytes = (text: string) => new TextEncoder().encode(text);
const file = (name: string, text = name) => [{ name, bytes: bytes(text) }];

/** A reader the test lets go, one file at a time. */
function slow() {
  const held = new Map<string, () => void>();
  const read = async (i: { bytes: Uint8Array }) => {
    const text = new TextDecoder().decode(i.bytes);
    await new Promise<void>((go) => held.set(text, go));
    return { ok: true as const, text };
  };
  const release = async (text: string) => {
    while (!held.has(text)) await new Promise((r) => setTimeout(r, 5));
    held.get(text)!();
  };
  const started = async (text: string) => {
    while (!held.has(text)) await new Promise((r) => setTimeout(r, 5));
  };
  return { read, release, started };
}

const holder = async (o: Parameters<typeof gateChat>[0]) => {
  const c = await gateChat(o);
  await c.say("All of it. Licence DED 4432.",
    ready({ licence: "DED 4432" }));
  const names = async () => (await c.record()).uploads.map((u) => u.name)
    .filter((n) => n !== "logo.png");
  return { ...c, names };
};

describe("a file on its way", () => {
  it("is listed before it is read, and shuts the door", async () => {
    const s = slow();
    const c = await holder({ read: s.read });
    const up = c.h.chat.upload(CLIENT, file("notice.txt",
      "Our licence is cancelled"));
    await s.started("Our licence is cancelled");
    expect(await c.names()).toEqual(["notice.txt"]);
    await c.say("Ok that is all.", talk("Noted."));
    expect(await c.opens()).toBe(false);
    expect((await c.door()).join()).toContain("reading of your file");
    await s.release("Our licence is cancelled");
    expect((await up).ok).toBe(true);
    const now = await c.record();
    expect(now.uploads.at(-1)!.summary).toContain("cancelled");
    expect(now.turns.map((t) => t.text).join())
      .toContain("Ok that is all.");
  });

  it("is kept beside one sent while it is read", async () => {
    const s = slow();
    const c = await holder({ read: s.read });
    const a = c.h.chat.upload(CLIENT, file("a.txt"));
    await s.started("a.txt");
    const b = c.h.chat.upload(CLIENT, file("b.txt"));
    await s.release("b.txt");
    await b;
    await s.release("a.txt");
    expect((await a).ok).toBe(true);
    expect((await c.names()).sort()).toEqual(["a.txt", "b.txt"]);
  });

  const unread = async (c: Awaited<ReturnType<typeof holder>>) => {
    const now = await c.record();
    expect(now.uploads.filter((u) => u.name !== "logo.png")
      .map((u) => [u.name, u.read, u.reading]))
      .toEqual([["n.txt", false, undefined]]);
    const told = now.turns.filter((t) => t.from === "agent"
      && t.text.includes("could not read n.txt"));
    expect(told).toHaveLength(1);
    const rows = (await marketingAsks(c.store, CLIENT))
      .filter((a) => a.words.includes("n.txt could not be read"));
    expect(rows).toHaveLength(1);
  };

  it("never read in time, it is filed so and nobody is locked out",
    async () => {
      const never = () => new Promise<never>(() => {});
      const c = await holder({ read: never, readLimitMs: 20 });
      await c.h.chat.upload(CLIENT, file("n.txt"));
      await unread(c);
    });

  it("left unread by a dead run, the next step files it", async () => {
    const s = slow();
    const c = await holder({ read: s.read });
    void c.h.chat.upload(CLIENT, file("n.txt"));
    await s.started("n.txt");
    const had = await c.store.get(CLIENT, "intake-chat",
      (await import("@payroll/contract")).marketingChatKey(CLIENT,
        "website"));
    if (!had.ok) throw new Error(had.message);
    await c.store.replace(CLIENT, "intake-chat", { ...had.record,
      uploads: had.record.uploads.map((u) => ({ ...u,
        reading: "2026-12-06T08:00:00.000Z" })) }, had.version);
    await c.say("Any news?", talk("Noted."));
    await unread(c);
  });
});
