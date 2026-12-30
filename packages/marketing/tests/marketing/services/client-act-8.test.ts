// A client act followed by another while a seat cannot answer: the team
// is told at the third silence, at once for a refused key. Stand-ins.
import { expect, it } from "vitest";
import { marketingIntakeChat } from "../../../src/marketing";
import { t9Rig } from "./t9-kit";
import { CLIENT, scriptedWith, verdicts, YES } from "./intake-chat-kit";

async function upload(fault: object) {
  const r = await t9Rig({});
  const s = scriptedWith(false, () => ({ say: "Hello." }),
    () => ({ say: "Got it." }));
  const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent,
    reviewer: verdicts(YES).reviewer, looker: async () => {
      throw Object.assign(new Error("no answer"), fault);
    } });
  await chat.start({ client: CLIENT, order: "o1", service: "website" });
  await chat.upload(CLIENT, [{ name: "shop.png",
    bytes: new Uint8Array([1, 2, 3]) }]);
  const about = async () => {
    const rows = await r.ports.store.list(CLIENT, "alarm");
    // the consent reading files its own row, saying nothing of the file
    return (rows.ok ? rows.records : []).filter((x) =>
      !(x.record as { subject: string }).subject.startsWith("consent"));
  };
  return { chat, about };
}

it("a file no looker could read is told at the third silence",
  async () => {
    const w = await upload({ noAnswer: true });
    expect(await w.about()).toEqual([]);
    await w.chat.resume(CLIENT);
    expect(await w.about()).toEqual([]);
    await w.chat.resume(CLIENT);
    expect(await w.about()).toHaveLength(1);
  });

it("a refused key is told at once", async () => {
  const w = await upload({ account: true });
  expect(await w.about()).toHaveLength(1);
});
