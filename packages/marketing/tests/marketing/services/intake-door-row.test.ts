// A door refusal on an intake road is our fault: the team gets one row,
// and the client who spoke is still answered.
import { describe, expect, it } from "vitest";
import { marketingIntakeChat } from "../../../src/marketing";
import { t9Rig } from "./t9-kit";
import { CLIENT, scriptedWith, verdicts, YES } from "./intake-chat-kit";

async function rig(fails: string, looked?: string) {
  const r = await t9Rig({});
  const s = scriptedWith(false, () => ({ say: "Hello, tell me more." }));
  const chat = marketingIntakeChat({ ports: r.ports,
    agent: async (i) => {
      if (i.state.turns.length > 0) throw new Error(fails);
      return s.agent(i);
    }, reviewer: verdicts(YES).reviewer,
    ...(looked ? { looker: async () => {
      throw new Error(looked);
    } } : {}) });
  await chat.start({ client: CLIENT, order: "o1", service: "website" });
  return { chat, store: r.ports.store };
}

const rows = async (g: Awaited<ReturnType<typeof rig>>) => {
  const l = await g.store.list(CLIENT, "alarm", (a) =>
    a.kind === "talk-held");
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record);
};

describe("a door refusal in the intake chat", () => {
  it("raises one team row and answers the client", async () => {
    const g = await rig("usage refused: job INT-intake-x: no job folder");
    await g.chat.reply(CLIENT, "We fit kitchens.");
    await g.chat.reply(CLIENT, "Are you there?");
    const got = await rows(g);
    expect(got).toHaveLength(1);
    expect(got[0]!.figures).toContain("usage refused");
    const st = await g.chat.state(CLIENT);
    if (!st.ok) throw new Error(st.message);
    expect(st.record.turns.at(-1)?.from).toBe("agent");
  });
  it("raises one when the look at a picture is refused", async () => {
    const g = await rig("no answer (error)",
      "sector bar refused: this website call carries no order file");
    await g.chat.upload(CLIENT, [{ name: "a.png",
      bytes: new Uint8Array([137, 80, 78, 71]) }]);
    expect((await rows(g))[0]?.figures).toContain("sector bar refused");
  });
  it("raises none for a model's own failure", async () => {
    const g = await rig("no answer (error)");
    await g.chat.reply(CLIENT, "We fit kitchens.");
    expect(await rows(g)).toEqual([]);
  });
});
