// On the real chat (LEDGER 5dq): a confirmation is the whole message,
// and it confirms only the one line asked just before it.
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
  floor: Object.entries(over).map(([field, value]) => ({ field, value })) });
/** Our question; as the retry after a refusal, it records the rest. */
const asks = (say: string, held: string[] = ["offer"]) => ({ ...base, say,
  floor: NEW_FLOOR.filter((f) => !held.includes(f.field)) });
/** Words of ours alone. */
const talks = (say: string) => ({ say } as ReturnType<typeof only>);
const OFFER = asks('You said "later": is that your offer?');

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
  let kept: string[] = [];
  return Object.assign(async (words: string) => {
    const r = await h.chat.plain("demo-bakery", words);
    if (!r.ok) throw new Error(r.message);
    kept = Object.keys(r.state.sentBack ?? {}).sort();
    return r.state.floor;
  }, { sentBack: () => kept });
}
const YES = only({ offer: "yes" });

describe("the confirmation is the whole message", () => {
  it.each(["yes", "Yes, that is my offer.", "yes please", "نعم صح",
    "eh akeed", "later", "thanks, later"])("keeps it: %s", async (v) => {
    const say = await held({ offer: "later" }, OFFER,
      v.includes("later") ? only({ offer: "later" }) : YES);
    expect((await say(v))["offer"]?.value).toBe("later");
  });
  it.each(["yes but I will tell you later", "correct, not now",
    "صح بس بعدين", "نعم، لحظة", "no", "why?"])(
    "confirms nothing: %s", async (v) => {
    for (const recorded of ["yes", "later"]) {
      const say = await held({ offer: "later" }, OFFER,
        only({ offer: recorded }));
      expect((await say(v))["offer"]).toBeUndefined();
    }
  });
});

describe("it counts for the line last asked, and one only", () => {
  const two = { offer: "later", goal: "no idea" };
  const both = only({ offer: "yes", goal: "yes" });
  const HELD = ["offer", "goal"];
  it("records neither on one yes to two", async () => {
    const say = await held(two, asks('Is "later" your offer, and "no '
      + 'idea" your audience?', HELD), both);
    const floor = await say("yes");
    expect(floor["offer"]).toBeUndefined();
    expect(floor["goal"]).toBeUndefined();
    // each was held: its own words given again keep it
    expect(say.sentBack()).toEqual(["goal", "offer"]);
  });
  it("records only the asked one, the other after its own yes",
    async () => {
      const say = await held(two,
        asks('You said "later": is that your offer?', HELD),
        only({ offer: "yes", goal: "yes" }),
        { ...only({ offer: "yes" }),
          say: 'And "no idea": is that your goal?' },
        only({ goal: "yes" }));
      const first = await say("yes");
      expect(first["offer"]?.value).toBe("later");
      expect(first["goal"]).toBeUndefined();
      expect((await say("yes"))["goal"]?.value).toBe("no idea");
    });
  it("confirms nothing after a turn about something else", async () => {
    const say = await held({ offer: "later" }, OFFER,
      talks("And what colours do you like?"), YES);
    await say("blue and cream");
    expect((await say("yes"))["offer"]).toBeUndefined();
  });
  it("does not confirm a line the question never named", async () => {
    const say = await held({ offer: "later" },
      asks("Is that all right?"), YES);
    expect((await say("yes"))["offer"]).toBeUndefined();
  });
  it("records one line on one yes to the same words twice", async () => {
    const say = await held({ offer: "later", goal: "later" },
      asks('You said "later": is that your offer?', ["offer", "goal"]),
      only({ offer: "yes", goal: "yes" }), only({ offer: "yes" }));
    const floor = await say("yes");
    expect(floor["offer"]?.value).toBe("later");
    expect(floor["goal"]).toBeUndefined();
  });
});
