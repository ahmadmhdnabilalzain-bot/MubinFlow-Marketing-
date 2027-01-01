// On the real chat (LEDGER 5dq): the record says which held line our
// message asked back; a yes to it keeps that one, unless the message
// also puts off, says no or asks.
import { describe, expect, it } from "vitest";
import {
  BRAND_NONE, BRIEF, chatRig, GUARD, NEW_FLOOR, READBACK,
} from "./intake-chat-kit";

const base = { say: `Shall I send this? ${READBACK}`, floor: NEW_FLOOR,
  brief: BRIEF, brandSource: BRAND_NONE, ...GUARD };
/** A first turn: every line, these given so. */
const turn = (over: Record<string, string>) => ({ ...base,
  floor: NEW_FLOOR.map((f) => f.field in over
    ? { field: f.field, value: over[f.field]! } : f) });
/** A later turn: only these lines. */
const only = (over: Record<string, string>) => ({ ...base,
  floor: Object.entries(over).map(([field, value]) => ({ field, value })),
  ...{} as { asksBack?: string } });
/** Our question; as the retry after a refusal, it records the rest. */
const asks = (say: string, held: string[] = ["offer"],
  asksBack?: string) => ({ ...base, say,
  ...(asksBack ? { asksBack } : {}) as { asksBack?: string },
  floor: NEW_FLOOR.filter((f) => !held.includes(f.field)) });
/** Words of ours alone. */
const talks = (say: string) => ({ say } as ReturnType<typeof only>);
const OFFER = asks('You said "later": is that your offer?', ["offer"],
  "offer");

type Turn = ReturnType<typeof only>;
/** The chat after "later" was sent back and asked about. */
async function held(sent: Record<string, string>, question: Turn,
  ...more: Turn[]) {
  const spare = [talks("Say more?"), talks("Say more?")];
  const script = [talks("What is the offer?"), turn(sent), question,
    ...more, ...spare];
  const h = await chatRig(script.map((t) => () => t), []);
  await h.chat.start({ client: "demo-bakery", order: "o-1",
    service: "website" });
  await h.chat.reply("demo-bakery", "Here it is.");
  return Object.assign(async (words: string) => {
    const r = await h.chat.plain("demo-bakery", words);
    if (!r.ok) throw new Error(r.message);
    return r.state.floor;
  }, { notices: () => h.seen.map((x: any) => x.notice ?? "").join(" ") });
}
const YES = only({ offer: "yes" });

describe("a yes to the line asked back", () => {
  it.each(["yes", "ok", "تمام", "صح", "correct", "yes 👍", "later",
    "thanks, later"])(
    "keeps it: %s", async (v) => {
    const say = await held({ offer: "later" }, OFFER,
      v.includes("later") ? only({ offer: "later" }) : YES);
    expect((await say(v))["offer"]?.value).toBe("later");
  });
  it.each(["yes but I will tell you later", "correct, not now",
    "صح بس بعدين", "نعم، لحظة", "no", "why?", "no that's wrong", "nah",
    "wrong", "that's not it", "مو هذا", "لا مو صحيح", "غلط", "مو أكيد",
    "خليها بعدين", "ma abi", "what do you mean", "my colour is blue",
    "that is wrong", "not at all", "I did not say that",
    "yes but it is not my answer", "مو هذا قصدي", "إي باجر",
    "We are in Dubai",
    "It is our van", "this is my cousin",
    // a question is never a yes, and a yes is the whole message
    "eh?", "ah?", "sah?", "اي؟", "later?", "that's the problem",
    "this is my question", "Yes, that is my offer.", "yes please",
    "نعم صح", "eh akeed", "yes it is", "Yes I confirm"])(
    "leaves to the closing reader: %s", async (v) => {
    for (const recorded of ["yes", "later"]) {
      const say = await held({ offer: "later" }, OFFER,
        only({ offer: recorded }));
      const offer = (await say(v))["offer"];
      expect(offer?.value).toBe("later");
      expect(offer?.toRead).toEqual({ reply: v,
        question: 'You said "later": is that your offer?' });
    }
  });
  it("takes another wording of a held line to the reader too",
    async () => {
      const say = await held({ offer: "later" }, OFFER,
        only({ offer: "fine" }));
      const offer = (await say("fine, I suppose"))["offer"];
      expect(offer?.value).toBe("later");
      expect(offer?.toRead?.reply).toBe("fine, I suppose");
    });
  it("takes another answer in the held one's place", async () => {
    const say = await held({ offer: "later" }, OFFER,
      only({ offer: "Cakes for offices" }));
    expect((await say("no, cakes for offices"))["offer"]?.value)
      .toBe("Cakes for offices");
  });
  it.each(["Is 'later' your offer?", "So *later* is it?", "[later]?"])(
    "reads the record, not our marks: %s", async (question) => {
      const say = await held({ offer: "later" },
        asks(question, ["offer"], "offer"), YES);
      expect((await say("that's right"))["offer"]?.value)
        .toBe("later");
    });
  it.each([undefined, "colours"])("asks nothing back unless the seat "
    + "names a held line (%s), and tells it so", async (name) => {
    const what = asks("What colours do you like?", ["offer"], name);
    const say = await held({ offer: "later" }, what, what, YES);
    expect((await say("yes"))["offer"]).toBeUndefined();
    expect(say.notices()).toMatch(/name it in `asksBack`/);
  });
});

describe("it counts for the line last asked, and one only", () => {
  const HELD = ["offer", "payHow"];
  const two = { offer: "normal", payHow: "normal" };
  const both = only({ offer: "yes", payHow: "yes" });
  it("keeps the one the record says this message asks", async () => {
    const say = await held(two, asks("Normal is how you take payment?",
      HELD, "payHow"), both, only({ payHow: "yes" }));
    const floor = await say("yes");
    expect(floor["payHow"]?.value).toBe("normal");
    expect(floor["offer"]).toBeUndefined();
  });
  it("asks the other after, each on its own yes", async () => {
    const say = await held(two, asks("Your offer: normal?", HELD, "offer"),
      both,
      { ...only({ offer: "yes" }), say: "And to pay: normal?",
        asksBack: "payHow" }, only({ payHow: "yes" }));
    const first = await say("yes");
    expect(first["offer"]?.value).toBe("normal");
    expect(first["payHow"]).toBeUndefined();
    expect((await say("yes"))["payHow"]?.value).toBe("normal");
  });
  it("confirms nothing after a turn about something else", async () => {
    const say = await held({ offer: "later" }, OFFER,
      talks("And what colours do you like?"), YES);
    await say("blue and cream");
    expect((await say("yes"))["offer"]).toBeUndefined();
  });
  it("never puts a question a third time in the same words", async () => {
    const same = talks("Is that your offer?");
    const say = await held({ offer: "later" },
      asks(same.say, ["offer"], "offer"), same, same,
      talks("For example: cakes to order. Is yours like that?"));
    await say("hm, one thing");
    await say("and another");
    expect(say.notices()).toMatch(/another way/);
  });
});

describe("a story held and agreed to", () => {
  it.each([["I started it at home", "yes"], ["A second shop", "ok"],
    ["I started it at home", "تمام"]])("closes as %s after %s",
    async (story, yes) => {
      // the story alone: nothing else in the turn to be refused
      const one = (value: string) => ({ say: "Thank you.",
        floor: [{ field: "storyStart", value }] } as
          ReturnType<typeof only>);
      const script = [talks("Tell me your story."), one(story),
        { say: "Is that your story?", asksBack: "storyStart" } as
          ReturnType<typeof only>,
        one("yes"), talks("Thank you.")];
      const h = await chatRig(script.map((t) => () => t), []);
      await h.chat.start({ client: "demo-bakery", order: "o-1",
        service: "website" });
      // only their own short words: no long story rides along
      const first = await h.chat.plain("demo-bakery", story);
      expect(first.ok && first.state.floor["storyStart"]).toBeFalsy();
      const then = await h.chat.plain("demo-bakery", yes);
      expect(then.ok && then.state.floor["storyStart"]?.value)
        .toBe(story);
    });
});
