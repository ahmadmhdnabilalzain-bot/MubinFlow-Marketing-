// A file that holds a password is not kept, and the client reads why:
// at once, or in the talk where the file could only be read later.
import { describe, expect, it } from "vitest";
import { marketingIntakeChat } from "../../../src/marketing";
import { t9Rig } from "./t9-kit";
import { CLIENT, scriptedWith, verdicts, YES } from "./intake-chat-kit";

const LINE = "shop.png was not kept, because it holds a password or "
  + "another secret. Please send it without.";
const PNG = [{ name: "shop.png", bytes: new Uint8Array([1, 2, 3]) }];
const seen = { ok: true as const, text: "admin password: Zebra-4471!" };

async function world(reader: () => Promise<typeof seen>) {
  const r = await t9Rig({});
  const chat = marketingIntakeChat({ ports: r.ports,
    agent: scriptedWith(false, () => ({ say: "Hello." })).agent,
    reviewer: verdicts(YES).reviewer, reader: reader as never });
  await chat.start({ client: CLIENT, order: "o1", service: "website" });
  const said = async () => {
    const g = await chat.state(CLIENT);
    if (!g.ok) throw new Error(g.message);
    return g.record.turns.filter((t) => t.text.includes(LINE));
  };
  return { chat, said };
}

describe("a file that holds a password", () => {
  it("is refused with the line the client reads", async () => {
    const w = await world(async () => seen);
    expect(await w.chat.upload(CLIENT, PNG))
      .toMatchObject({ ok: false, code: "upload-refused", message: LINE });
  });

  it("read only later, is said in the talk, once", async () => {
    let up = false;
    const w = await world(async () => {
      if (!up) throw Object.assign(new Error("no answer"),
        { noAnswer: true });
      return seen;
    });
    expect(await w.chat.upload(CLIENT, PNG))
      .toMatchObject({ ok: false, code: "agent-silent" });
    up = true;
    expect((await w.chat.resume(CLIENT)).ok).toBe(true);
    await w.chat.reply(CLIENT, "Thank you.");
    expect((await w.said()).map((t) => t.from)).toEqual(["agent"]);
  });
});
