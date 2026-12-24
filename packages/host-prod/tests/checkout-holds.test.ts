// LEDGER 5bf, 4rh, 4un: what holds an order before payment, the same on
// the host and the app: an ads order with no form, a dialect asked on
// the form or in the chat, and an Arabic-only logo kit.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { checkSocialForm, socialFormRecords, writeSocialForm }
  from "../src/social-form";
import { CLIENT } from "./kit";
import { answerLanguage, world } from "./social-world";

process.env["MARKETING_SERVICE_FOLDER"] = fs.mkdtempSync(
  path.join(os.tmpdir(), "ch-"));
type W = Awaited<ReturnType<typeof world>>;
const INPUT = { platforms: [{ platform: "instagram", handle: "demo" }],
  goal: "orders", package: 1 };

const form = (w: W, dialect: string) => writeSocialForm(
  socialFormRecords(w.h)!, CLIENT, w.order,
  { ...INPUT, languages: ["en", "ar"], dialect });
const state = (w: W, order = w.order) => w.s.flow.payState(CLIENT, order);

/** A further order of `service`, with the chat's language answer. */
async function other(w: W, service: string, said?: string) {
  const c = await w.s.flow.choose(CLIENT, "standard",
    { start: "2027-03-01", days: 45 }, service);
  if (!c.ok) throw new Error(c.message);
  if (said) {
    await w.h.ports.store.transaction(CLIENT, async (tx) => {
      const at = "2026-12-21T08:00:00Z";
      return tx.create(CLIENT, "intake-chat", { client: CLIENT,
        order: c.order.id, service: service as "logo-identity",
        status: "open", scenario: null, turns: [], benchmarks: [],
        brief: {}, briefVersion: 0, uploads: [], study: null,
        ready: false, startedAt: at,
        floor: { language: { value: said, at } } });
    });
  }
  return c.order.id;
}

describe("the order's form says a dialect", () => {
  it("holds the order, unless the chat asks for formal Arabic",
    async () => {
      const w = await world({ unasked: true });
      await form(w, "Emirati");
      expect(await state(w)).toMatchObject({ ok: false,
        code: "dialect-held" });
      await answerLanguage(w.h, w.order, "Both, formal Arabic please");
      expect(await state(w)).not.toMatchObject({ code: "dialect-held" });
      await w.h.close();
    }, 90_000);
  it("takes \"none\" and \"formal\" as no dialect", () => {
    for (const d of ["", "none", "Formal", "MSA", "no dialect"]) {
      const c = checkSocialForm({ ...INPUT, dialect: d });
      expect(c.ok && c.form.answers.dialect, d).toBeUndefined();
    }
    const c = checkSocialForm({ ...INPUT, dialect: "Saudi" });
    expect(c.ok && c.form.answers.dialect).toBe("Saudi");
    expect(checkSocialForm({ ...INPUT, dialect: "x".repeat(41) }))
      .toMatchObject({ ok: false, code: "bad-language" });
  });
});

describe("the other holds before payment", () => {
  it("holds an ads order until its form is filled", async () => {
    const w = await world({ unasked: true });
    expect(await state(w, await other(w, "paid-social")))
      .toMatchObject({ ok: false, code: "form-not-filled" });
    await w.h.close();
  }, 90_000);
  it("holds an Arabic-only logo order and says why", async () => {
    const w = await world({ unasked: true });
    expect(await state(w, await other(w, "logo-identity", "Arabic only")))
      .toMatchObject({ ok: false, code: "arabic-logo-not-ready",
        message: expect.stringMatching(/Arabic only/) });
    await w.h.close();
  }, 90_000);
  it("lets a logo order in both languages go on", async () => {
    const w = await world({ unasked: true });
    expect(await state(w, await other(w, "logo-identity", "Both")))
      .not.toMatchObject({ code: "arabic-logo-not-ready" });
    await w.h.close();
  }, 90_000);
});
