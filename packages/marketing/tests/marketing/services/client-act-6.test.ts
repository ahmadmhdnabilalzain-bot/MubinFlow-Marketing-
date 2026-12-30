// A client act followed by another while a seat cannot answer. Stand-ins.
import { expect, it } from "vitest";
import { marketingIntakeChat } from "../../../src/marketing";
import { t9Rig } from "./t9-kit";
import { CLIENT, scriptedWith, verdicts, YES } from "./intake-chat-kit";

it("an intake agent that stays silent is told to the team", async () => {
  const r = await t9Rig({});
  let down = false;
  const s = scriptedWith(false, () => {
    if (down) throw Object.assign(new Error("no answer"), { noAnswer: true });
    return { say: "Hello." };
  });
  const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent,
    reviewer: verdicts(YES).reviewer });
  await chat.start({ client: CLIENT, order: "o1", service: "website" });
  down = true;
  for (const words of ["No old logo.", "Hello?", "Anyone there?"]) {
    await chat.reply(CLIENT, words);
  }
  const rows = await r.ports.store.list(CLIENT, "alarm");
  expect(rows.ok ? rows.records.length : 0).toBeGreaterThan(0);
});
