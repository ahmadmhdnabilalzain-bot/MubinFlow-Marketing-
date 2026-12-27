// Dialogue shot with the character's own voice (cm-vb-dialogue-shot).
// Providers are scripted or absent; nothing leaves the machine.
import { beforeAll, describe, expect, it } from "vitest";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";
import {
  addDraft, dialogueLimits, dialoguePrompt, fitDialogue, lockAsset,
  planDialogueShot, runDialogueShot, type Registry,
} from "../src";
import type { CallContext } from "../src";
import { falQueue, MP3, MP4, PNG } from "./kit";

const CK = { check: { notes: [], sections: [] } };
const AT = "2026-12-20T10:00:00Z";
const tries = (["angle", "shot-size", "scene-light", "two-shot"] as const)
  .flatMap((d, i) => [0, 1, 2].map((k) => ({ dimension: d,
    file: `t${i}${k}.png`, matches: true })));
function registry(lock: boolean): Registry {
  const a = addDraft([], "noor", "character", "Noor");
  if (!a.ok) throw new Error(a.message);
  if (!lock) return a.registry;
  const l = lockAsset(a.registry, "noor", { kind: "tries", tries, at: AT });
  if (!l.ok) throw new Error(l.message);
  return l.registry;
}
const speaker = (lock = true) => ({ id: "noor", pictures: [PNG],
  registry: registry(lock) });
const LINE = "These dates have been in my family for generations.";
const base = { scene: "Noor stands at a date stall in a Dubai souq.",
  line: LINE, voice: MP3, speaker: speaker(), ...CK };

describe("the speech fits the take", () => {
  it("a line of about four seconds is a five second take", () => {
    const f: any = fitDialogue(LINE, { voiceSeconds: 3.6 });
    expect(f.seconds).toBe(5);
    expect(f.voiceSeconds).toBe(3.6);
    expect(f.trim).toBeUndefined();
  });
  it("without a measured voice the script's own time is used", () => {
    const f: any = fitDialogue(LINE);
    expect(f.voiceSeconds).toBeGreaterThan(2);
    expect(f.seconds).toBeGreaterThanOrEqual(dialogueLimits().min);
  });
  it("a line shorter than the least take is lengthened and trimmed", () => {
    const { min } = dialogueLimits();
    const f: any = fitDialogue("Welcome.", { voiceSeconds: 0.8 });
    expect(f.seconds).toBe(min);
    expect(f.trim).toBe(2);
  });
  it("a line over the longest take is refused, in words", () => {
    const { max } = dialogueLimits();
    const f: any = fitDialogue(LINE, { voiceSeconds: max + 2 });
    expect(f.ok).toBe(false);
    expect(f.message).toContain(`${max} at most`);
    expect(f.message).toContain("cut the line");
  });
  it("a take is never over the schema's longest, for either model", () => {
    for (const m of ["muse_video_2_0", "happy_wan"] as const) {
      const { min, max } = dialogueLimits(m);
      const f: any = fitDialogue(LINE, { voiceSeconds: 5, model: m });
      expect(f.seconds).toBeGreaterThanOrEqual(min);
      expect(f.seconds).toBeLessThanOrEqual(max);
    }
  });
  it("a padding that is not a finite number is refused, not NaN", () => {
    for (const padding of [Number.NaN, -50, Infinity]) {
      const f: any = fitDialogue(LINE, { voiceSeconds: 3.6, padding });
      expect(f.ok).toBe(false);
      expect(f.message).toContain("padding");
    }
    const z: any = fitDialogue(LINE, { voiceSeconds: 3.6, padding: 0 });
    expect(z.seconds).toBe(4);
  });
  it("a measured voice that is not finite is refused in words", () => {
    const f: any = fitDialogue(LINE, { voiceSeconds: Infinity });
    expect(f.ok).toBe(false);
    expect(f.message).toContain("voice");
  });
  it("an empty line has no take", () => {
    expect((fitDialogue("   ") as any).ok).toBe(false);
  });
});

describe("the request carries the voice and the face", () => {
  it("holds reference_audio_urls and reference_image_urls", () => {
    const p: any = planDialogueShot({ ...base, voiceSeconds: 3.6 });
    expect(p.endpoint).toBe("meta/muse-video-2/reference-to-video");
    expect(p.body.reference_audio_urls).toHaveLength(1);
    expect(p.body.reference_audio_urls[0])
      .toMatch(/^data:audio\/mpeg;base64,/);
    expect(p.body.reference_image_urls[0])
      .toMatch(/^data:image\/png;base64,/);
    expect(p.body).toMatchObject({ duration: 5, resolution: "720p" });
    expect(p.uploads.map((u: any) => u.field)).toEqual(
      ["reference_image_urls", "reference_audio_urls"]);
    expect(p.cost).toBeGreaterThan(0);
    expect(p.fit.seconds).toBe(5);
  });
  it("the prompt names the sound, not the words or a result", () => {
    const p: any = planDialogueShot({ ...base, voiceSeconds: 3.6 });
    expect(p.body.prompt).toBe(dialoguePrompt(base.scene));
    expect(p.body.prompt).not.toContain(LINE);
    expect(p.body.prompt).not.toMatch(/perfect|flawless|in sync/i);
  });
  it("plans the same for happy_wan", () => {
    const p: any = planDialogueShot({ ...base, voiceSeconds: 3.6,
      model: "happy_wan" });
    expect(p.endpoint).toContain("reference-to-video");
    expect(p.body.reference_audio_urls).toHaveLength(1);
  });
  it("refuses an unlocked speaker before any spend", () => {
    const p: any = planDialogueShot({ ...base, speaker: speaker(false),
      voiceSeconds: 3.6 });
    expect(p.ok).toBe(false);
    expect(p.message).toContain("refused before spend");
    expect(p.message).toContain("noor");
  });
  it("refuses a speaker with no pictures, and a line too long", () => {
    const none: any = planDialogueShot({ ...base,
      speaker: { ...speaker(), pictures: [] } });
    expect(none.message).toContain("pictures");
    const long: any = planDialogueShot({ ...base, voiceSeconds: 40 });
    expect(long.ok).toBe(false);
  });
  it("refuses a voice that is not a sound", () => {
    const p: any = planDialogueShot({ ...base, voice: PNG,
      voiceSeconds: 3.6 });
    expect(p.ok).toBe(false);
  });
});

describe("the one call", () => {
  // the pre-make gate is open for these fakes, injected in code (4tr)
  beforeAll(() => injectGate(openGate()));
  it("is sent once, with both references, and returns the film", async () => {
    const q = falQueue("video");
    const c: CallContext = { client: "demo-bakery", planId: "plan-d-1",
    work: "piece",
      key: "stand-in-key-0003", http: q.http, timeoutMs: 1000,
      sleep: async () => {}, ceilings: {}, filmDelivery: "inline",
      references: [] };
    const r: any = await runDialogueShot(c, { ...base,
      voiceSeconds: 3.6 });
    expect(r.ok).toBe(true);
    expect(r.fit.seconds).toBe(5);
    expect(r.files[0]).toEqual(MP4);
    const posts = q.seen.filter((x: any) => x.method === "POST");
    expect(posts).toHaveLength(1);
    const body = JSON.parse(posts[0]!.body!);
    expect(body.reference_audio_urls).toHaveLength(1);
  });
});
