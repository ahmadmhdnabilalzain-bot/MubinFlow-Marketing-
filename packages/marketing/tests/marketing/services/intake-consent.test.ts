// A consent line of the intake closes only with a yes the client said,
// to the question that asked it; a no or a doubt leaves it open.
import { describe, expect, it } from "vitest";
import type { MarketingIntakeAgentTurn }
  from "../../../src/marketing";
import { chatRig, CLIENT, type Script } from "./intake-chat-kit";

const LINE = "afterPayment";
const ASK = "After you pay we connect the accounts. Do you agree?";
const ask: Script = () => ({ say: ASK });
/** The agent reports the client's latest message as `answer`. */
const report = (answer: "yes" | "no" | "unclear",
  question = ASK): Script => (i) => {
  const words = i.state.turns.filter((t) => t.from === "client")
    .at(-1)!.text;
  return { say: ASK, floor: [{ field: LINE, value: "yes", answer, words,
    question }] } as MarketingIntakeAgentTurn;
};

async function talk(...steps: Script[]) {
  const rig = await chatRig([ask, ...steps]);
  // the kit adds a favourite page to what the client types
  await rig.chat.start({ client: CLIENT, order: "o1",
    service: "website" });
  const state = async () => {
    const s = await rig.chat.state(CLIENT);
    if (!s.ok) throw new Error(s.message);
    return s.record;
  };
  const say = async (w: string) => rig.chat.reply(CLIENT, w);
  return { rig, state, say };
}

describe("a consent line", () => {
  it.each(["absolutely not", "Yes but not the photo of my son", "لا",
    "قطعا لا"])("%s declared yes stays open", async (words) => {
    const t = await talk(report("yes"));
    await t.say(words);
    expect((await t.state()).floor[LINE]).toBeUndefined();
  });

  it.each(["yes, agreed", "نعم موافق"])("%s closes it", async (words) => {
    const t = await talk(report("yes"));
    await t.say(words);
    expect((await t.state()).floor[LINE]?.value).toBe("yes");
  });

  it("an answer with no declaration closes nothing", async () => {
    // the kit fills a missing answer, so this one is given in part
    const t = await talk(() => ({ say: ASK,
      floor: [{ field: LINE, value: "yes", answer: "yes" }] }));
    await t.say("yes");
    expect((await t.state()).floor[LINE]).toBeUndefined();
    expect(t.rig.seen.at(-1)!.notice).toMatch(/is a consent/);
  });

  it("an answer to another question closes nothing", async () => {
    const t = await talk(report("yes", "Do you like blue?"));
    await t.say("ok");
    expect((await t.state()).floor[LINE]).toBeUndefined();
  });

  it("a yes then a no opens it and files the no", async () => {
    const t = await talk(report("yes"), report("no"), report("yes"));
    await t.say("yes, agreed");
    await t.say("stop, I do not agree");
    const s = await t.state();
    expect(s.floor[LINE]).toBeUndefined();
    expect(s.declined?.[LINE]?.value).toMatch(/do not agree/);
    // a no then a yes in a later message closes it
    await t.say("agreed now, go ahead");
    const after = await t.state();
    expect(after.floor[LINE]?.value).toBe("yes");
    expect(after.declined?.[LINE]).toBeUndefined();
  });
});
