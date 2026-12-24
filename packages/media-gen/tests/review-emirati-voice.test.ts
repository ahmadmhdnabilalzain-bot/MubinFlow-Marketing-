// Review of the 24 December ruling: no generated voice speaks Emirati
// dialect, by every road that makes a voice from words.
import { describe, expect, it } from "vitest";
import { speakLong, speakPart } from "../src";
import type { CallContext } from "../src";
import { planDialogueShot } from "../src/dialogue-shot";
import { nationalDressFault }
  from "../../../tools/lib/national-dress.mjs";
import { audio, MP3, PNG, scripted } from "./kit";

const DIALECT = "شلونك الحين";
const no = { ok: false, message: expect.stringContaining("Emirati") };
const ctx = (http: CallContext["http"]): CallContext => ({
  client: "demo-bakery", key: "stand-in-key-0001", http, timeoutMs: 1000,
  sleep: async () => {}, ceilings: {}, filmDelivery: "inline",
  references: [] });
const spoken = { model: "eleven_v4", voiceId: "voice-abc12345",
  language: "ar", format: { extension: "mp3", mime: "audio/mpeg",
    code: "mp3_44100_128", rate: 44100 } } as any;

describe("Emirati dialect by every voice road", () => {
  it("ElevenLabs speech sends nothing", async () => {
    const s = scripted(() => audio(MP3));
    expect(await speakPart(ctx(s.http), { ...spoken, text: DIALECT }))
      .toMatchObject(no);
    expect(s.seen).toHaveLength(0);
  });

  it("a long speech is refused before its first part is paid", async () => {
    const s = scripted(() => audio(MP3));
    const text = `${"اطلب الآن من المخبز. ".repeat(4)}${DIALECT}.`;
    expect(await speakLong(ctx(s.http), { ...spoken, text, maxChars: 30 }))
      .toMatchObject(no);
    expect(s.seen).toHaveLength(0);
  });

  it("a dialogue shot refuses its spoken line", () => {
    expect(planDialogueShot({ scene: "Noor stands at a date stall.",
      line: DIALECT, voice: MP3, speaker: { id: "noor", pictures: [PNG],
        registry: [] as any }, check: { notes: [], sections: [] } }))
      .toMatchObject(no);
  });
});

describe("a person presented as Emirati", () => {
  it("is refused with a word between", () => {
    for (const t of ["An Emirati young woman at a counter",
      "an Emirati elderly man", "two Emirati local families"]) {
      expect(nationalDressFault(t)).toContain("Emirati");
    }
    expect(nationalDressFault("Emirati coffee for guests")).toBe("");
  });
});
