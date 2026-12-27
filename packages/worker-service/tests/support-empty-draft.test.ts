// A draft with no words in it is read as an answer (and counted), and
// nothing of it may ever be kept for, or sent to, a client.
import { tryCounter } from "../../marketing/tests/marketing/try-counter-kit";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerSupport, marketingFileSupport,
} from "@payroll/marketing/marketing";
import { readDraft } from "../src/support-draft";
import { addClient, open } from "./kit";

const CLIENT = "demo-bakery";
const AT = "2026-12-20T09:00:00.000Z";
const EN = "Your order is on its way.";
const AR = "طلبك في الطريق إليك.";

async function answeredWith(en: string, ar: string) {
  const p = await open();
  await addClient(p, CLIENT);
  const store = p.ports.store;
  const filed = await marketingFileSupport({ limit: tryCounter(), store,
    now: () => AT, fallbackClient: CLIENT },
  { client: CLIENT, topic: "delivery", visitor: "v-1", lang: "en",
    email: "owner@placeholder.example", message: "Where is it?" });
  expect(filed.ok).toBe(true);
  const text = JSON.stringify({ en, ar, settled: true });
  const draft = readDraft(text)!;
  expect(draft).toMatchObject({ ok: true, en, ar });
  // more passes than the three counted asks, a day apart
  for (let day = 20; day < 26; day += 1) {
    await marketingAnswerSupport({ store,
      now: () => `2026-12-${day}T09:00:00.000Z` }, async () => draft);
  }
  const sent = await store.list(CLIENT, "client-message");
  const replies = await store.list(CLIENT, "support-reply");
  if (!sent.ok || !replies.ok) throw new Error("records unreadable");
  return { sent: sent.records.map((x) => x.record),
    replies: replies.records.map((x) => x.record) };
}

describe("an empty support draft", () => {
  it.each([["", ""], [EN, ""], ["", AR], ["  ", "\u200f"]])(
    "never reaches a client: %j / %j", async (en, ar) => {
      const { sent, replies } = await answeredWith(en, ar);
      // counted as no answer: after the third ask the matter goes to the
      // owner and the client is sent the honest line alone
      expect(replies.map((r) => r.outcome)).toContain("owner");
      expect(sent.length).toBeGreaterThan(0);
      // nothing waits to be passed or was passed with the seat's words
      for (const r of replies) {
        expect(r.outcome).not.toBe("answered");
        expect(r.waits).toBeUndefined();
      }
      for (const m of sent) {
        const said = JSON.stringify(m);
        if (en.trim()) expect(said).not.toContain(en);
        if (ar === AR) expect(said).not.toContain(AR);
        // whatever did go out says something in both languages
        const words = m as { text?: { en: string; ar: string } };
        if (words.text) {
          expect(words.text.en.trim()).not.toBe("");
          expect(words.text.ar.trim()).not.toBe("");
        }
      }
    });
});
