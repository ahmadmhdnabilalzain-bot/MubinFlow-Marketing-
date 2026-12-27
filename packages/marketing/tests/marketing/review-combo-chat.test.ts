// Review of combo-chat (LEDGER 4ro, 4rl): a price said in a form the
// word list missed, a change that skips its round, and one yes filed
// twice. Each test fails on the code as merged.
import { marketingMemoryStore } from "../../src/marketing";
import { describe, expect, it } from "vitest";
import {
  marketingComboChat, type ComboAgentTurn, type ComboRecord,
  type ComboRecords,
} from "../../src/marketing/services/combo-chat";

const C = "demo-bakery", ID = "combo-1";
const me = { kind: "client", id: "noor" } as const;
const SHOWN = [{ id: "c1-1", headline: "Warm morning", idea: "bread" }];
const LIMITS = { logo: 2, website: 2 };

function memory(): ComboRecords {
  const all = new Map<string, string>();
  return {
    get: async <T>(c: string, k: string) => {
      const v = all.get(`${c}|${k}`);
      return v === undefined ? undefined : JSON.parse(v) as T;
    },
    put: async (c, k, v) => { all.set(`${c}|${k}`, JSON.stringify(v)); } };
}
async function rig(script: ComboAgentTurn[], slow = false) {
  const records = memory();
  const combo: ComboRecord = { id: ID, client: C, changes: [],
    orders: { logo: "o-l", website: "o-w" }, openedAt: "2026-12-20T09:00Z",
    concept: { id: "c1-1", headline: "Warm morning", idea: "bread",
      said: "yes", by: me, at: "2026-12-20T09:00Z" } };
  await records.put("combo-order", `${C}/${ID}`, combo);
  let n = 0;
  const chat = marketingComboChat({ records, tries: 1,
    ports: { store: marketingMemoryStore(),
      clock: { now: async () => ({ ok: true as const,
      instant: "2026-12-20T09:01:00.000Z" }) } } as never,
    agent: async () => { const x = script[Math.min(n++, script.length - 1)]!;
      if (slow) await new Promise((r) => setTimeout(r, 5)); return x; } });
  const say = (w: string) => chat.reply(C, ID, w, me,
    { concepts: SHOWN, limits: LIMITS });
  const read = async () => (await records.get<ComboRecord>("combo-order",
    `${C}/${ID}`))!;
  return { say, read };
}

describe("review: no price in any spelling (4ro)", () => {
  const SAID = ["The Arabic plural: خمسمئة دراهم. Shall I go ahead?",
    "That is Dhs 500 for it. Shall I go ahead?",
    "That is 500 Dh for it. Shall I go ahead?",
    "٥٠٠ د.إ للتعديل. هل أتابع؟",
    "The pricing is fair. Shall I go ahead?",
    "We will charge for it. Shall I go ahead?",
    "كلفة التعديل قليلة. هل أتابع؟",
    "It is $500 for that. Shall I go ahead?"];
  for (const s of SAID) {
    it(`refuses: ${s}`, async () => {
      const r = await rig([{ say: s }]);
      const a = await r.say("how much?");
      expect(a.ok).toBe(false);
    });
  }
});

describe("review: a change is a taste or a fact, nothing else", () => {
  it("refuses a change whose matter is neither (it would skip a round)",
    async () => {
      const text = "make the logo bolder";
      const r = await rig([{ say: `I will ask: ${text} for the logo. Go?`,
        change: { half: "logo", matter: "other" as never, text } }]);
      expect((await r.say("bolder")).ok).toBe(false);
    });
});

describe("review: one yes is filed once", () => {
  it("two yes said at once spend one round, not two", async () => {
    const text = "warmer colours";
    const r = await rig([{ say: `Your logo: ${text}. Go ahead?`,
      change: { half: "logo", matter: "taste", text } },
    { say: "Done.", confirmed: true }]);
    await r.say("warmer colours please");
    await Promise.all([r.say("yes"), r.say("yes")]);
    expect((await r.read()).changes.length).toBe(1);
  });
});
