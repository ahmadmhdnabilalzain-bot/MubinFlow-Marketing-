// The output a piece is made at: pixels, rate, weight, length, sound.
import { z } from "zod";

/** The file formats the product makes. */
export const MarketingFormat = z.enum([
  "mp4", "mov", "webm", "jpg", "png", "webp", "gif", "mp3", "wav", "m4a",
  "pdf", "srt", "vtt", "glb",
]);
export type MarketingFormat = z.infer<typeof MarketingFormat>;

const Sound = z.strictObject({
  channels: z.number().int().min(0).max(8),
  sampleRateHz: z.number().int().min(8000).max(192000),
});

/** An output profile; an image holds only pixels and format. A right
 * size may list other formats it allows besides its own. */
export const MarketingOutputProfile = z.strictObject({
  width: z.number().int().min(1).optional(),
  height: z.number().int().min(1).optional(),
  frameRate: z.number().positive().max(240).optional(),
  bitRateKbps: z.number().int().min(1).optional(),
  lengthSeconds: z.number().positive().optional(),
  format: MarketingFormat,
  allowedFormats: z.array(MarketingFormat).optional(),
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

/** The dimensions the right size states and `asked` leaves out. */
export function marketingProfileMissing(asked: P, rightSize: P): string[] {
  const out: string[] = NUMERIC.filter(
    (k) => rightSize[k] !== undefined && asked[k] === undefined);
  if (rightSize.sound && !asked.sound) out.push("sound");
  return out;
}

/** Whether the right size allows the format asked. */
export function marketingFormatAllowed(asked: P, rightSize: P): boolean {
  const ok = rightSize.allowedFormats ?? [rightSize.format];
  return ok.includes(asked.format) || asked.format === rightSize.format;
}
