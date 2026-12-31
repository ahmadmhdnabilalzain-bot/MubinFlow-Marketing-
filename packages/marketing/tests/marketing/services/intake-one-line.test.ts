// Checklist lines are asked one after the other (LEDGER 5dq): a reply
// that asks for more than one goes back to the agent and is never
// shown; one list of what was understood, to confirm, is not asking.
import { describe, expect, it } from "vitest";
import { chatRig, CLIENT, SECTOR, type Script } from "./intake-chat-kit";

const THREE = "What do you sell? Who buys it? When do you open?";
const LIST = "Here is what I understood: a home bakery, custom cakes, "
  + "Dubai. Is that right?";
// the first line is said before the client has spoken: it records nothing
const hello: Script = () => ({ say: "Tell me about your business.",
  asking: ["offer"] });
const one: Script = () => ({ say: "What do you sell?", sector: SECTOR,
  asking: ["offer"] });
const three: Script = () => ({ say: THREE, sector: SECTOR,
  asking: ["offer", "whyUs", "launch"] });

async function talk(...steps: Script[]) {
  const rig = await chatRig(steps);
  await rig.chat.start({ client: CLIENT, order: "o1",
    service: "website" });
  await rig.chat.plain(CLIENT, "I sell cakes.");
  const got = await rig.chat.state(CLIENT);
  if (!got.ok) throw new Error(got.message);
  const shown = got.record.turns.filter((t) => t.from === "agent")
    .map((t) => t.text).join("\n");
  return { rig, shown };
}

describe("one checklist line at a time", () => {
  it("sends a reply with three questions back, with the reason",
    async () => {
      const { rig, shown } = await talk(hello, three, one);
      expect(shown).not.toContain(THREE);
      expect(rig.seen.at(-1)!.notice).toContain("one line at a time");
    });
  it("never shows it, however often it is tried", async () => {
    const { shown } = await talk(hello, three);
    expect(shown).not.toContain(THREE);
  });
  it("lets the list to confirm through", async () => {
    const { shown } = await talk(hello, () => ({ say: LIST, sector: SECTOR,
      asking: [] }));
    expect(shown).toContain(LIST);
  });
  it("counts two fields of one question as one line", async () => {
    const { shown } = await talk(hello, () => ({ say: "Tell me what you do.",
      sector: SECTOR, asking: ["offer", "offer"] }));
    expect(shown).toContain("Tell me what you do.");
  });
});
