// LEDGER 4yz: a real client asks for Arabic on the form, in the
// order's chat or in the signed brief; a mention anywhere else, and the
// website's own languages, ask for nothing.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { briefOfBook } from "../src/social-ports";
import { socialChatPort, socialFormRecords, writeSocialForm }
  from "../src/social-form";
import { CLIENT } from "./kit";
import { world } from "./social-world";

process.env["MARKETING_SERVICE_FOLDER"] = fs.mkdtempSync(
  path.join(os.tmpdir(), "sf-"));
const INPUT = { platforms: [{ platform: "instagram", handle: "demo" }],
  goal: "orders", package: 1 };
type W = Awaited<ReturnType<typeof world>>;

const chat = (w: W, value: string, prefilled?: "site-study") =>
  w.h.ports.store.transaction(CLIENT, async (tx) => {
    const at = "2026-12-21T08:00:00Z";
    const r = await tx.create(CLIENT, "intake-chat", {
      client: CLIENT, order: w.order, service: "organic-social",
      status: "open", scenario: null, turns: [], benchmarks: [],
      floor: { language: { value, at } }, brief: {
        "Staff": "Our staff speak Arabic" }, briefVersion: 0,
      uploads: [], study: null, ready: false, startedAt: at,
      ...(prefilled ? { prefilled: { language: prefilled } } : {}),
    });
    if (!r.ok) throw new Error(r.message);
    return r;
  });
const asked = async (w: W) =>
  (await briefOfBook(w.h)(CLIENT, w.order)).languages;

describe("4yz: the languages a client asked for", () => {
  it("refuses the brief until the client has answered (5bf)",
    async () => {
      const w = await world({ pay: true, unasked: true });
      await expect(asked(w)).rejects.toThrow(/which language/);
      await w.h.close();
    }, 60_000);
  it("reads the chat's answer to the language question", async () => {
    const w = await world({ pay: true, unasked: true });
    await chat(w, "Arabic only, please");
    expect(await asked(w)).toEqual(["ar"]);
    await w.h.close();
  }, 60_000);
  it("takes no language from the website or a passing mention",
    async () => {
      const w = await world({ pay: true, unasked: true });
      await chat(w, "English and Arabic", "site-study");
      await expect(asked(w)).rejects.toThrow(/which language/);
      await w.h.close();
    }, 60_000);
  it("reads the form's choice and the voice-over's language", async () => {
    const w = await world({ pay: true, unasked: true });
    const forms = socialFormRecords(w.h)!;
    await writeSocialForm(forms, CLIENT, w.order, INPUT);
    await socialChatPort(forms).write(CLIENT, w.order,
      { voiceover: { voice: "female", language: "arabic" } });
    expect(await asked(w)).toEqual(["en", "ar"]);
    await w.h.close();
    const b = await world({ pay: true, unasked: true });
    await writeSocialForm(socialFormRecords(b.h)!, CLIENT, b.order,
      { ...INPUT, languages: ["ar"] });
    expect(await asked(b)).toEqual(["ar"]);
    await b.h.close();
  }, 120_000);
});
