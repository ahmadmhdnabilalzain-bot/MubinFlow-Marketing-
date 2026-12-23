import { describe, expect, it } from "vitest";
import { marketingRaiseTicket } from "../../../src/marketing";
import { CLIENT, SITE, chatRig } from "./intake-chat-kit";

const CARD = "my card is 4111 1111 1111 1111, please take it";

async function opened() {
  const t = await chatRig([() => ({ say: "Tell me more." }) as never]);
  await t.chat.start({ client: CLIENT, order: "o1", website: SITE,
    service: "website" } as never);
  return t;
}

describe("a card number typed in a chat", () => {
  it("is refused in plain words and nothing of it is kept", async () => {
    const t = await opened();
    const r = await t.chat.reply(CLIENT, CARD);
    expect(!r.ok && r.code).toBe("card-number-refused");
    expect(!r.ok && r.message).toMatch(/card number.*not kept.*take it/);
    const st = await t.chat.state(CLIENT);
    expect(JSON.stringify(st)).not.toContain("4111");
  });

  it("is refused in a help ticket, with nothing filed", async () => {
    const t = await opened();
    const r = await marketingRaiseTicket({ store: t.r.ports.store,
      notify: t.r.ports.notify, now: () => "2026-12-07T00:00:00.000Z" },
    CLIENT, { kind: "stuck", page: "/client", words: CARD, lang: "en" });
    expect(!r.ok && r.code).toBe("card-number-refused");
    const l = await t.r.ports.store.list(CLIENT, "help-ticket");
    expect(l.ok && l.records).toEqual([]);
  });

  it("leaves words with other numbers alone", async () => {
    const t = await opened();
    const r = await t.chat.reply(CLIENT, "We open at 9 and sell 40 cakes.");
    expect(r.ok).toBe(true);
  });
});
