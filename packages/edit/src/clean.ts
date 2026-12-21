// Voice clean-up: the rumble taken off and the steady hiss and hum
// taken down. The noise reducer only works when told how loud the
// noise is, so the floor is measured from the clip's quietest moments
// and kept with the setting.
import { z } from "zod";
import { ff } from "./ff";

export const cleanSchema = z.strictObject({
  /** 1 (light) to 10 (heavy). */
  strength: z.number().min(1).max(10),
  /** The measured level of the noise on its own, in dB. */
  floorDb: z.number().min(-80).max(-20),
});
export type Clean = z.infer<typeof cleanSchema>;

/** The filters: rumble off, then the noise reduced by 9 to 36 dB. */
export const cleanChain = (c: Clean): string[] => ["highpass=f=80",
  `afftdn=nr=${(6 + c.strength * 3).toFixed(0)}:nf=${c.floorDb.toFixed(1)}`];

/** The noise floor of a span of a file: the tenth percentile of its
 * tenth-of-a-second levels, which is the pauses between words. */
export async function noiseFloor(file: string, ss: number, t: number):
Promise<number> {
  const r = await ff("ffmpeg", ["-hide_banner", "-nostats", "-ss",
    String(ss), "-t", String(t), "-i", file, "-vn", "-af",
    "aformat=channel_layouts=mono,asetnsamples=n=4800:p=0,astats="
    + "metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall."
    + "RMS_level:file=-", "-f", "null", "-"]);
  const v = [...r.out.matchAll(/RMS_level=(-?[\d.]+)/g)]
    .map((m) => Number(m[1])).sort((a, b) => a - b);
  if (v.length === 0) throw new Error("no sound to measure in this clip");
  const q = v[Math.floor(v.length * 0.1)] as number;
  return Math.min(-20, Math.max(-80, q));
}
