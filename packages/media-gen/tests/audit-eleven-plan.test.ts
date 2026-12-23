// The routed ElevenLabs tools name the plan call they were made for, as
// every render does (4tz): with none, nothing is sent.
import { describe, expect, it } from "vitest";
import { elevenTools } from "../src/route-eleven";
import { dubAudio } from "../src/dub-relip";
import type { CallContext } from "../src/types";
import { audio, CLIENT, MP3, MP4, rig, scripted } from "./kit";

const fmt = { format: "mp3_44100_128", codec: "mp3", rate: 44100,
  extension: "mp3", mime: "audio/mpeg" };

describe("an ElevenLabs tool with no plan id", () => {
  it.each(["speak", "isolate", "change", "dub"])("%s sends nothing",
    async (name) => {
      const s = scripted(() => audio(MP3));
      const r = await rig({ http: s.http, mayLeave: async () => true });
      const t = elevenTools(r.opts) as any;
      const ref = (await r.files.put(CLIENT, { purpose: "media",
        bytes: MP3, extension: "mp3" }) as any).ref;
      const rec = { ref, seconds: 8 };
      const got: any = await {
        speak: () => t.speak(CLIENT, { voiceId: "voice-abc12345",
          model: "eleven_v4", language: "ar", format: fmt, text: "مرحبا" }),
        isolate: () => t.isolate(CLIENT, rec),
        change: () => t.change(CLIENT, rec, { voiceId: "voice-abc12345",
          model: "eleven_multilingual_sts_v2", format: fmt }),
        dub: () => t.dub(CLIENT, { ...rec, languages: ["ar"] }),
      }[name]!();
      expect(got.ok).toBe(false);
      expect(got.message).toMatch(/plan call/);
      expect(s.seen).toHaveLength(0);
    });

  it("a dub for a relip sends nothing either", async () => {
    const s = scripted();
    const c = { client: CLIENT, key: "k", http: s.http, timeoutMs: 1000,
      sleep: async () => {}, ceilings: {}, filmDelivery: "inline",
      references: [] } as CallContext;
    const got: any = await dubAudio(c, { film: MP4, seconds: 8,
      language: "ar" });
    expect(got.message).toMatch(/plan call/);
    expect(s.seen).toHaveLength(0);
  });
});
