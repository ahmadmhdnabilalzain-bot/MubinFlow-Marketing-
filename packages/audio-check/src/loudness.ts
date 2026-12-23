// Integrated loudness and true peak (EBU R128) through ffmpeg's
// ebur128 filter, the same program the rest of the repository runs.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

const exec = promisify(execFile);

export type Loudness = { lufs: number; truePeakDb: number;
  rangeLu: number };
export type LoudnessTarget = { targetLufs: number; toleranceLu?: number;
  maxTruePeakDb: number };
export type LoudnessResult = Loudness & { target: LoudnessTarget;
  passed: boolean; reasons: string[] };

/** Reads the closing summary the filter prints. */
export function parseEbur128(log: string): Loudness | null {
  const i = log.lastIndexOf("Summary:");
  if (i < 0) return null;
  const s = log.slice(i);
  const num = (re: RegExp) => {
    const m = re.exec(s);
    if (!m) return NaN;
    return m[1]!.endsWith("inf")
      ? (m[1]!.startsWith("-") ? -Infinity : Infinity) : Number(m[1]);
  };
  const lufs = num(/I:\s+(-?[\d.]+|-?inf)\s+LUFS/);
  const tp = num(/Peak:\s+(-?[\d.]+|-?inf)\s+dBFS/);
  const range = num(/LRA:\s+(-?[\d.]+)\s+LU/);
  if (Number.isNaN(lufs) || Number.isNaN(tp)) return null;
  return { lufs, truePeakDb: tp, rangeLu: Number.isNaN(range) ? 0 : range };
}

export async function measureLoudness(file: string): Promise<Loudness> {
  const args = ["-hide_banner", "-nostats", "-i", file, "-vn", "-af",
    "ebur128=peak=true", "-f", "null", "-"];
  const r = await exec("ffmpeg", args, { maxBuffer: 1 << 26,
    ...ffLimit("ffmpeg", args) });
  const got = parseEbur128(String(r.stderr));
  if (!got) throw new Error("ffmpeg gave no loudness summary");
  return got;
}

/** Judges a measurement against the target. Silence cannot pass. */
export function judgeLoudness(m: Loudness, t: LoudnessTarget):
LoudnessResult {
  const tol = t.toleranceLu ?? 1;
  const reasons: string[] = [];
  if (!Number.isFinite(m.lufs)) reasons.push("no sound measured");
  else if (Math.abs(m.lufs - t.targetLufs) > tol) {
    reasons.push(`loudness ${m.lufs} LUFS is not within ${tol} LU of `
      + `${t.targetLufs}`);
  }
  if (m.truePeakDb > t.maxTruePeakDb) {
    reasons.push(`true peak ${m.truePeakDb} dBTP is over `
      + `${t.maxTruePeakDb}`);
  }
  return { ...m, target: t, passed: reasons.length === 0, reasons };
}
