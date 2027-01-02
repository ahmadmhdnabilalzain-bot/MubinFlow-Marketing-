// Two tabs write to one chat at once, the second at any write of the
// first: both tabs' words are kept, and nothing is asked twice.
import { describe, expect, it } from "vitest";
import { CLIENT } from "./intake-chat-kit";
import { gateChat, ready, talk } from "./intake-gate-kit";

describe("words from two tabs after the yes", () => {
  it.each([1, 2, 3, 4, 5, 6])("are both on the record, write %i",
    async (at) => {
    const c = await gateChat();
    await c.say("Permit 88. Licence DED 4432.",
      ready({ licence: "DED 4432", permits: "Permit 88" }));
    expect(await c.opens()).toBe(true);
    const write = c.store.transaction.bind(c.store);
    let other = false;
    let writes = 0;
    c.store.transaction = (async (...a: Parameters<typeof write>) => {
      writes += 1;
      if (!other && writes === at) {
        other = true;
        await c.h.chat.plain(CLIENT, "From the other tab.");
      }
      return write(...a);
    }) as never;
    const r = await c.h.chat.plain(CLIENT, "From this tab.");
    const theirs = (await c.record()).turns
      .filter((t) => t.from === "client").map((t) => t.text).join("\n");
    if (!other) return;
    expect(r.ok).toBe(true);
    expect(theirs).toContain("From the other tab.");
    expect(theirs).toContain("From this tab.");
  });
});

describe("two tabs while a reply is due", () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8])("ask once, read %i", async (at) => {
    const c = await gateChat();
    const read = c.store.get.bind(c.store);
    let reads = 0;
    let other = false;
    let inside = false;
    c.store.get = (async (...a: Parameters<typeof read>) => {
      if (!inside && !other && a[1] === "intake-chat"
        && (reads += 1) === at) {
        other = inside = true;
        await c.h.chat.plain(CLIENT, "From the other tab.");
        inside = false;
      }
      return read(...a);
    }) as never;
    await c.say("From this tab.", talk("What is your licence number?"));
    const { turns } = await c.record();
    const theirs = turns.filter((t) => t.from === "client")
      .map((t) => t.text).join("\n");
    expect(theirs).toContain("From this tab.");
    if (other) expect(theirs).toContain("From the other tab.");
    const last = turns.map((t) => t.from).lastIndexOf("client");
    expect(turns.slice(last + 1).filter((t) => /licence/.test(t.text))
      .length).toBeLessThan(2);
  });
});

describe("another tab while a file is taken in", () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])("ask once, read %i",
    async (at) => {
      const c = await gateChat({ read: (async ({ bytes }: {
        bytes: Uint8Array }) => ({ ok: true as const,
        text: new TextDecoder().decode(bytes) })) as never });
      await c.say("Hello.", talk("What is your licence number?"));
      const read = c.store.get.bind(c.store);
      let reads = 0;
      let other = false;
      let inside = false;
      c.store.get = (async (...a: Parameters<typeof read>) => {
        if (!inside && !other && a[1] === "intake-chat"
          && (reads += 1) === at) {
          other = inside = true;
          await c.h.chat.plain(CLIENT, "From the other tab.");
          inside = false;
        }
        return read(...a);
      }) as never;
      await c.h.chat.upload(CLIENT, [{ name: "menu.txt",
        bytes: new TextEncoder().encode("Our menu.") }], "");
      const { turns } = await c.record();
      const last = turns.map((t) => t.from).lastIndexOf("client");
      expect(turns.slice(last + 1).filter((t) => /licence/.test(t.text))
        .length).toBeLessThan(2);
    });
});

describe("a second yes while the other tab writes", () => {
  const seams = [1, 2, 3, 4].flatMap((at) => [false, true]
    .map((hand) => [at, hand] as const));
  it.each(seams)("is taken on the list as it stands, read %i, %s",
    async (at, hand) => {
      const c = await gateChat();
      await c.say("Permit 88. Licence DED 4432.",
        ready({ licence: "DED 4432", permits: "Permit 88" }));
      await c.h.chat.approve(CLIENT);
      if (hand) await c.h.chat.handOver(CLIENT);
      const read = c.store.get.bind(c.store);
      let reads = 0;
      let other = false;
      let inside = false;
      c.store.get = (async (...a: Parameters<typeof read>) => {
        if (!inside && !other && (reads += 1) === at) {
          other = inside = true;
          await c.h.chat.plain(CLIENT, "One more thing.");
          inside = false;
        }
        return read(...a);
      }) as never;
      const yes = await c.h.chat.confirm(CLIENT, "yes");
      expect(yes).toMatchObject({ ok: true });
    });
});
