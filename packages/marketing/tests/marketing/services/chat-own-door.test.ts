// A call our own door refuses (spend, knowledge) in a chat: our fault,
// not the client's. The words and the file wait, one row goes to the
// team at once, and nothing says the file could not be read.
import { describe, expect, it } from "vitest";
import { DoorRefusal } from "../../../../../tools/lib/model-door.mjs";
import { UsageRefusal } from "../../../../../tools/lib/usage.mjs";
import { marketingIntakeChat } from "../../../src/marketing";
import { chatRig } from "./intake-chat-kit";

const KEY = "demo-bakery/website";
const CLIENT = "demo-bakery";

async function world(fail: () => Error) {
  let down = false;
  const { r, chat } = await chatRig([() => {
    if (down) throw fail();
    return { say: "Tell me more.", floor: [], ready: false };
  }]);
  await chat.start({ client: CLIENT, order: "j1", service: "website" });
  const rows = async () => {
    const l = await r.ports.store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith("chat intake/website"));
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  return { r, chat, rows, down: () => { down = true; } };
}

describe.each([["spend", () => new UsageRefusal("over the cap")],
  ["knowledge", () => new DoorRefusal("no pool")]])(
  "our %s door refuses", (_name, fail) => {
    it("keeps the words and tells the team once, at once", async () => {
      const w = await world(fail);
      w.down();
      const said = await w.chat.reply(KEY, "We sell cakes");
      expect(said).toMatchObject({ ok: false, code: "agent-account" });
      await w.chat.resume(KEY);
      const rows = await w.rows();
      expect(rows).toHaveLength(1);
      expect(JSON.stringify(rows[0])).toContain("our own system");
    });

    it("leaves a picture waiting, never 'could not be read'",
      async () => {
        const w = await world(fail);
        const chat = marketingIntakeChat({ ports: w.r.ports,
          agent: async () => ({ say: "ok", floor: [], ready: false }),
          reviewer: async () => ({ enough: false, gaps: [] }),
          looker: async () => { throw fail(); } });
        await chat.upload(KEY, [{ name: "front.png",
          bytes: new Uint8Array([137, 80, 78, 71]) }], "Our shop");
        const g = await chat.state(KEY);
        expect(g.ok && g.record.uploads.at(-1))
          .toMatchObject({ read: false, waiting: true });
        expect(await w.rows()).toHaveLength(1);
      });
  });
