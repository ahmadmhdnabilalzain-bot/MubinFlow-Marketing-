import { z } from "zod";
import { Lang, text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";

const Voice = z.strictObject({
  id: text(1, 40),
  language: Lang,
  voiceRef: text(1, 160),
  note: marketingProse(300),
});

const Effect = z.strictObject({
  at: z.number().min(0),
  what: text(1, 160),
  ref: text(1, 160),
});

const Stem = z.strictObject({ name: text(1, 60), ref: text(1, 160) });

/** How far a mix may sit from the platform's loudness target, in LU. */
export const MARKETING_LOUDNESS_TOLERANCE = 1.5;

const Mix = marketingSection({
  platform: text(1, 60),
  targetLufs: z.number().min(-40).max(0),
  measuredLufs: z.number().min(-70).max(0),
  truePeakDbtp: z.number().min(-40).max(3),
});

/** The body of a sound pass, one key per template section. */
export const MarketingSoundPassBody = z.strictObject({
  voice: marketingTable(Voice, { min: 1 }),
  effects: marketingTable(Effect),
  music: marketingSection({
    trackRef: text(1, 160),
    licence: text(1, 200),
    note: marketingProse(300),
  }),
  mix: Mix,
  stems: marketingTable(Stem, { min: 1 }),
});
export type MarketingSoundPassBody = z.infer<typeof MarketingSoundPassBody>;

/** The whole sound pass: frame and body. */
export const MarketingSoundPass = marketingArtifact(
  "sound-pass", MarketingSoundPassBody,
).superRefine((doc, ctx) => {
  const m = doc.body.mix;
  if (Math.abs(m.measuredLufs - m.targetLufs)
    > MARKETING_LOUDNESS_TOLERANCE) {
    ctx.addIssue({ code: "custom", path: ["body", "mix", "measuredLufs"],
      message: "the measured loudness is within 1.5 LU of the target" });
  }
  requireBuiltFrom(doc, ctx, ["rough-cut"], "a sound pass");
});
export type MarketingSoundPass = z.infer<typeof MarketingSoundPass>;

/** Template heading -> body key. */
export const MARKETING_SOUND_PASS_SECTIONS = {
  "Voice": "voice",
  "Effects": "effects",
  "Music": "music",
  "Mix": "mix",
  "Stems": "stems",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_SOUND_PASS_HEADER = [] as const;
