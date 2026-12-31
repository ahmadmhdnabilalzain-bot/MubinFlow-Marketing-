// The agent's own list of asked lines is not taken on trust (5dq): a
// reply showing two question marks goes back, in either language. Quoted
// client words and the lines of a list to confirm are not asking.
import { describe, expect, it } from "vitest";
import { chatRig, CLIENT, SECTOR, type Script } from "./intake-chat-kit";

const hello: Script = () => ({ say: "Tell me about your business.",
  asking: ["offer"] });
const saying = (say: string, asking: string[] = []): Script => () =>
  ({ say, sector: SECTOR, asking });

async function shown(say: string, asking?: string[]) {
  const rig = await chatRig([hello, saying(say, asking)]);
  await rig.chat.start({ client: CLIENT, order: "o1",
    service: "website" });
  await rig.chat.plain(CLIENT, "I sell cakes.");
  const got = await rig.chat.state(CLIENT);
  if (!got.ok) throw new Error(got.message);
  return { rig, text: got.record.turns.map((t) => t.text).join("\n") };
}

describe("two question marks with one line declared, or none", () => {
  it.each([["What do you sell? Who buys it?", ["offer"]],
    ["ماذا تبيعون؟ ومن يشتري منكم؟", ["offer"]],
    ["What do you sell? When do you open?", []]] as const)(
    "goes back and is never shown: %s", async (say, asking) => {
      const { rig, text } = await shown(say, [...asking]);
      expect(text).not.toContain(say);
      expect(rig.seen.at(-1)!.notice).toContain("one line at a time");
    });
});

describe("what is not asking", () => {
  it.each([
    'You wrote "Cakes? Yes? Always" on your sign. Is that your line?',
    "كتبتم «كيك؟ نعم؟» على اللوحة. هل هذا شعاركم؟",
    "I understood:\n- Sells cakes (also savoury?)\n- Dubai\nIs that "
      + "right?",
    "ما فهمته:\n• كيك (ومالح؟)\n• دبي\nهل هذا صحيح؟",
  ])("is shown: %s", async (say) => {
    expect((await shown(say)).text).toContain(say.replace(/\n/g, " "));
  });
});
