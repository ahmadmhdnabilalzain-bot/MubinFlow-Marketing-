// The sizes of a Nano Banana 3 picture: each ratio's 1K, 2K and 4K
// pixel size (Google's table, the model behind fal's endpoint) and the
// smallest tier that holds the size asked for. 8K is never picked: it
// is asked for by name.
export type Tier = "1K" | "2K" | "4K" | "8K";
/** Each ratio's 1K, 2K and 4K pixel size, from the page's table. */
export const RATIOS: Record<string, [string, string, string]> = {
  "1:1": ["1024x1024", "2048x2048", "4096x4096"],
  "1:4": ["512x2048", "1024x4096", "2048x8192"],
  "1:8": ["352x2816", "704x5632", "1408x11264"],
  "2:3": ["832x1248", "1664x2496", "3328x4992"],
  "3:2": ["1248x832", "2496x1664", "4992x3328"],
  "3:4": ["864x1152", "1752x2336", "3504x4672"],
  "4:1": ["2048x512", "4096x1024", "8192x2048"],
  "4:3": ["1152x864", "2336x1752", "4672x3504"],
  "4:5": ["895x1120", "1817x2272", "3634x4544"],
  "5:4": ["1120x895", "2272x1817", "4544x3634"],
  "8:1": ["2816x352", "5632x704", "11264x1408"],
  "9:16": ["756x1344", "1530x2720", "3060x5440"],
  "16:9": ["1344x756", "2720x1530", "5440x3060"],
  "21:9": ["1493x640", "3061x1312", "6122x2624"],
};
const TIERS: Tier[] = ["1K", "2K", "4K"];
const dims = (s: string) => s.split("x").map(Number) as [number, number];

/** The ratio and smallest size that hold the picture asked for. */
export function pickNb3Size(w: number, h: number):
{ ratio: string; tier: Tier } | null {
  for (const [ratio, sizes] of Object.entries(RATIOS)) {
    const [bw, bh] = dims(sizes[0]);
    if (Math.abs(bw / bh - w / h) > 0.01 * (bw / bh)) continue;
    for (let i = 0; i < 3; i++) {
      const [sw, sh] = dims(sizes[i]!);
      if (sw >= w && sh >= h) return { ratio, tier: TIERS[i]! };
    }
  }
  return null;
}
