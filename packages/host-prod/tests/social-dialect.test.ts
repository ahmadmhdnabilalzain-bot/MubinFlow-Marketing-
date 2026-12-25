// LEDGER 5bf, 4rh: the client asked for a dialect in words on screen
// and captions. The Arabic check judges formal Arabic only, so the
// order waits, with that reason, before any payment is taken.
import { giveList } from "../../signup/tests/list-kit";
import { describe, expect, it } from "vitest";
import { briefOfBook } from "../src/social-ports";
import { CLIENT } from "./kit";
import { answerLanguage, world, fileForm }
  from "./social-world";

const ask = (w: Awaited<ReturnType<typeof world>>) =>
  w.s.flow.pay(CLIENT, w.order, { success: "/ok", cancel: "/no" });

describe("a social order that asks for a dialect", () => {
  it("cannot be paid and says why", async () => {
    const w = await world({ unasked: true });
    await answerLanguage(w.h, w.order, "Arabic, in Emirati dialect");
    const r = await ask(w);
    expect(r).toMatchObject({ ok: false,
      message: expect.stringMatching(/Emirati dialect.*held/) });
    expect((await w.s.book.order(CLIENT, w.order))!.session)
      .toBeUndefined();
    await w.h.close();
  }, 60_000);
  it("is held when the chat recorded any asked dialect", async () => {
    const w = await world({ unasked: true });
    await answerLanguage(w.h, w.order, "Arabic", "egyptian");
    expect(await ask(w)).toMatchObject({ ok: false,
      message: expect.stringMatching(/egyptian dialect.*held/) });
    await w.h.close();
  }, 60_000);
  it("is paid as usual when formal Arabic is asked", async () => {
    const w = await world({ unasked: true });
    await answerLanguage(w.h, w.order, "Arabic, formal, no dialect");
    await fileForm(w.h, w.order);
    await giveList(w.h.ports.store, CLIENT, w.order, "organic-social");
    expect((await ask(w)).ok).toBe(true);
    await w.h.close();
  }, 60_000);
  it("hands the makers the dialect, so nothing is written", async () => {
    const w = await world({ unasked: true });
    await answerLanguage(w.h, w.order, "Both, Arabic in khaleeji slang");
    expect((await briefOfBook(w.h)(CLIENT, w.order)).dialect)
      .toBe("khaleeji slang");
    await w.h.close();
  }, 60_000);
});
