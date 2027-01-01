// A word is as old as the message that carried it, never as the moment we
// read it: a slow file sent before the client's later words, or before a
// ruling on them, does not count as their latest word. The seat is told to
// ask once which is right. A file sent after those words still counts.
import { describe, expect, it } from "vitest";
import { CLIENT } from "./intake-chat-kit";
import { gateChat, licence, rest, talk } from "./intake-gate-kit";

const ASK = "sent before their later words";

async function rig() {
  const held: (() => void)[] = [];
  const c = await gateChat({ read: async ({ bytes }) => {
    const text = new TextDecoder().decode(bytes);
    if (text.startsWith("slow")) {
      await new Promise<void>((free) => held.push(free));
    }
    return { ok: true as const, text };
  } });
  expect((await c.say("Here is the rest.", rest)).ok).toBe(true);
  const upload = (text: string) => c.h.chat.upload(CLIENT, [{
    name: "old.txt", bytes: new TextEncoder().encode(text) }], "");
  /** Sends a file whose reading does not end until it is freed. */
  const slow = async (text: string) => {
    const sending = upload(`slow ${text}`);
    while (held.length === 0) await new Promise((r) => setTimeout(r, 5));
    return async () => {
      held.splice(0).forEach((free) => free());
      expect((await sending).ok).toBe(true);
    };
  };
  const told = async () => (await c.record()).turns
    .filter((t) => t.text.includes(ASK)).length;
  return { ...c, upload, slow, told };
}

describe("a file read after the client's later words", () => {
  it("does not take back the licence they gave since", async () => {
    const c = await rig();
    const read = await c.slow("We have no licence");
    await c.say("Our licence is DED 4432", licence("DED 4432"));
    await c.say("That is all.", talk("Noted."));
    await read();
    expect((await c.record()).floor["licence"]?.value).toBe("DED 4432");
    expect(await c.rows()).toEqual([]);
    expect(await c.told()).toBe(1);
  });

  it("does not outrank our team's ruling on later words", async () => {
    const c = await rig();
    const read = await c.slow("We have no licence");
    await c.say("Our licence is in process", licence("in process"));
    expect(await c.rows()).toHaveLength(1);
    await c.rule("settled: DED 7777");
    await c.say("Any news?", talk("Noted."));
    await read();
    const st = await c.record();
    expect(st.musts?.["licence"]?.ruling?.value).toBe("DED 7777");
    expect(st.floor["licence"]?.value).toBe("DED 7777");
    expect(await c.rows()).toEqual([]);
    expect(await c.door()).not.toContain("The trade licence");
    expect(await c.told()).toBe(1);
  });

  it("sent after their words, is still their latest", async () => {
    const c = await rig();
    await c.say("Our licence is DED 4432", licence("DED 4432"));
    await c.say("That is all.", talk("Noted."));
    expect((await c.upload("We have no licence")).ok).toBe(true);
    expect((await c.record()).floor["licence"]).toBeUndefined();
    expect(await c.rows()).toHaveLength(1);
    expect(await c.told()).toBe(0);
  });
});
