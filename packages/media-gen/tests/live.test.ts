// One live proof for each adapter. These call the providers and spend
// money from the account whose key is in the environment, so they run
// only when MARKETING_MEDIA_GEN_LIVE=1. They are not run in the
// build, and the keys are read from the environment, never a file.
import { describe, expect, it } from "vitest";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createGeneratingMedia } from "../src";
import { CLIENT, openGate, request, sheet } from "./kit";

const live = process.env.MARKETING_MEDIA_GEN_LIVE === "1";
const d = describe.skipIf(!live);

async function wired() {
  const host = marketingMemoryHost();
  const cap: any = marketingMintCapabilities({},
    ["media-google", "media-elevenlabs", "media-openai", "media-fal"]);
  const sealed = async (p: string, v: string) => {
    const r: any = await host.ports.secrets.seal("operator",
      { purpose: p, value: v });
    return { name: `${p}-key`, ref: r.ref as string };
  };
  const slot = async (p: string, env: string) => {
    const v = process.env[env];
    return v ? sealed(p, v) : { name: `${p}-key` };
  };
  const media = createGeneratingMedia({ firstShot: openGate(),
    inner: host.ports.media,
    files: host.ports.files, clock: host.ports.clock,
    keys: { secrets: host.ports.secrets, cap: cap.capabilities.adapter,
      holder: "operator", slots: {
        // the relay holds the Gemini key; a test never reads one
        google: await sealed("media-google", "relay-holds-the-key"),
        elevenlabs: await slot("media-elevenlabs", "ELEVENLABS_API_KEY"),
        openai: await slot("media-openai", "OPENAI_API_KEY"),
        fal: await slot("media-fal", "FAL_KEY"),
      } }, ceilings: { openaiImageOutputTokens: 6000 } });
  return { media, files: host.ports.files };
}

d("live: one call for each adapter", () => {
  it("a picture", async () => {
    const r = await wired();
    const ref = await sheet(r as any, { kind: "image",
      prompt: "a plain white cup on a wooden table, soft daylight" });
    const g: any = await r.media.generate(CLIENT,
      request("image", { requestSheet: ref }));
    expect(g).toMatchObject({ ok: true });
  });
  it("a short film", async () => {
    const r = await wired();
    const ref = await sheet(r as any, { kind: "video",
      prompt: "steam rising from a cup, still camera" });
    const g: any = await r.media.generate(CLIENT, request("video",
      { requestSheet: ref, asked: { width: 640, height: 360,
        lengthSeconds: 3, format: "mp4" } }));
    expect(g).toMatchObject({ ok: true });
  });
  it("a spoken line", async () => {
    const r = await wired();
    const ref = await sheet(r as any, { kind: "voice",
      prompt: "Fresh bread, every morning.", voice: {
        id: process.env.ELEVENLABS_VOICE_ID ?? "", language: "en" } });
    const g: any = await r.media.generate(CLIENT,
      request("voice", { requestSheet: ref }));
    expect(g).toMatchObject({ ok: true });
  });
  it("a picture from OpenAI", async () => {
    const r = await wired();
    const ref = await sheet(r as any, { kind: "image", purpose: "draft",
      prompt: "a plain white cup on a wooden table" });
    const g: any = await r.media.generate(CLIENT, request("image",
      { requestSheet: ref, provider: "openai",
        model: "gpt-image-2.6-flare" }));
    expect(g).toMatchObject({ ok: true });
  });
  it("a short piece of music", async () => {
    const r = await wired();
    const ref = await sheet(r as any, { kind: "music",
      prompt: "gentle acoustic guitar", instrumental: true });
    const g: any = await r.media.generate(CLIENT, request("music",
      { requestSheet: ref, asked: { lengthSeconds: 5, format: "mp3" } }));
    expect(g).toMatchObject({ ok: true });
  });
});
