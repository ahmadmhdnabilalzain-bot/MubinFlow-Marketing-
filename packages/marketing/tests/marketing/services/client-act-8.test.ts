// A client act followed by another while a seat cannot answer. Stand-ins.
import { expect, it } from "vitest";
import { marketingIntakeChat } from "../../../src/marketing";
import { t9Rig } from "./t9-kit";
import { CLIENT, scriptedWith, verdicts, YES } from "./intake-chat-kit";

it("a file no looker could read is told to the team", async () => {
  const r = await t9Rig({});
  const s = scriptedWith(false, () => ({ say: "Hello." }),
    () => ({ say: "Got it." }));
  const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent,
    reviewer: verdicts(YES).reviewer, looker: async () => {
      throw Object.assign(new Error("no answer"), { noAnswer: true });
    } });
  await chat.start({ client: CLIENT, order: "o1", service: "website" });
  await chat.upload(CLIENT, [{ name: "shop.png",
    bytes: new Uint8Array([1, 2, 3]) }]);
  const rows = await r.ports.store.list(CLIENT, "alarm");
  // the consent reading files its own row, which says nothing of the file
  const about = (rows.ok ? rows.records : []).filter((x) =>
    !(x.record as { subject: string }).subject.startsWith("consent"));
  expect(about.length).toBeGreaterThan(0);
});
