// The output a piece is made at: pixels, rate, weight, length, sound.
import { z } from "zod";
import { text } from "./primitives";

const Sound = z.strictObject({
  channels: z.number().int().min(0).max(8),
  sampleRateHz: z.number().int().min(8000).max(192000),
});

/** An output profile; an image holds only pixels and format. */
export const MarketingOutputProfile = z.strictObject({
  width: z.number().int().min(1).optional(),
  height: z.number().int().min(1).optional(),
  frameRate: z.number().positive().max(240).optional(),
  bitRateKbps: z.number().int().min(1).optional(),
  lengthSeconds: z.number().positive().optional(),
  format: text(1, 40),
  sound: Sound.optional(),
});
export type MarketingOutputProfile = z.infer<typeof MarketingOutputProfile>;

type P = MarketingOutputProfile;
const NUMERIC = [
  "width", "height", "frameRate", "bitRateKbps", "lengthSeconds",
] as const;

/** The dimensions in which `asked` goes above `rightSize`. */
export function marketingProfileExcess(asked: P, rightSize: P): string[] {
  const out: string[] = [];
  for (const k of NUMERIC) {
    const a = asked[k];
    if (a !== undefined && (rightSize[k] === undefined || a > rightSize[k]))
      out.push(k);
  }
  const [a, r] = [asked.sound, rightSize.sound];
  if (a && !r) out.push("sound");
  else if (a && r) {
    if (a.channels > r.channels) out.push("sound.channels");
    if (a.sampleRateHz > r.sampleRateHz) out.push("sound.sampleRateHz");
  }
  return out;
}
