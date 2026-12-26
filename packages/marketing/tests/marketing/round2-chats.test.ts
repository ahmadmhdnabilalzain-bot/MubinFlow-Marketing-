// The adjust chat's reply carries the record's outside-order line; the
// combo chat refuses a price said or set, not the word itself.
import { marketingMemoryStore } from "../../src/marketing";
import { describe, expect, it } from "vitest";
import {
  marketingComboChat, type ComboAgentTurn, type ComboRecord,
  type ComboRecords,
} from "../../src/marketing/services/combo-chat";

const C = "demo-bakery", ID = "combo-1";
const me = { kind: "client", id: "noor" } as const;

function memory(): ComboRecords {
  const all = new Map<string, string>();
  return {
    get: async <T>(c: string, k: string) => {
      const v = all.get(`${c}|${k}`);
      return v === undefined ? undefined : JSON.parse(v) as T;
    },
    put: async (c, k, v) => { all.set(`${c}|${k}`, JSON.stringify(v)); } };
}
async function reply(t: ComboAgentTurn) {
  const records = memory();
  const combo: ComboRecord = { id: ID, client: C, changes: [],
    orders: { website: "o-w" }, openedAt: "2026-12-20T09:00Z",
    concept: { id: "c1", headline: "Warm", idea: "bread", said: "yes",
      by: me, at: "2026-12-20T09:00Z" } };
  await records.put("combo-order", `${C}/${ID}`, combo);
  const chat = marketingComboChat({ records, tries: 1,
    ports: { store: marketingMemoryStore(),
      clock: { now: async () => ({ ok: true as const,
      instant: "2026-12-20T09:01:00.000Z" }) } } as never,
    agent: async () => t });
  return chat.reply(C, ID, "hello", me, { concepts: [],
    limits: { logo: 2, website: 2 } });
}
const change = (text: string, say: string): ComboAgentTurn => ({ say,
  change: { half: "website", matter: "taste", text } });

describe("an honest change that names a price list", () => {
  it.each([
    "remove the price list", "move the pricing page to the top",
    "hide the prices", "أزل قائمة الأسعار من الصفحة",
  ])("is said back: %s", async (text) => {
    expect((await reply(change(text,
      `For the website: ${text}. Go ahead? هل أتابع؟`))).ok).toBe(true);
  });
  it.each([
    "set the price to 500", "tell me the price of this change",
    "the price list costs AED 40",
  ])("still refuses a price: %s", async (text) => {
    expect((await reply(change(text,
      `For the website: ${text}. Go ahead?`))).ok).toBe(false);
  });
});
