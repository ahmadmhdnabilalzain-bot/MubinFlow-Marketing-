// One shot line of a sample file read into a breakdown shot. The line
// holds a time range, then fields in a fixed order separated by
// semicolons: framing, angle, camera, then the action (which may use
// semicolons itself), then the light, then "held:" and "sound:". The
// three leading fields and the trailing light are taken by position;
// whatever lies between is the action. A line that does not match the
// form returns undefined: it is not read by guesswork.
import type { BreakdownShot } from "./prompt-reverse-types";

const HEAD = /^-?\s*(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*s?:\s*(.*)$/s;

/** The shot a sample line records, or undefined. */
export function parseShotLine(line: string): BreakdownShot | undefined {
  const m = HEAD.exec(line.replace(/\s+/g, " ").trim());
  if (m === null) return undefined;
  const parts = m[3]!.split(/;\s*/).filter((p) => p !== "");
  const key = (k: string) => {
    const at = parts.findIndex((p) => p.toLowerCase().startsWith(k));
    return at < 0 ? undefined : parts.splice(at, 1)[0]!.slice(k.length)
      .trim();
  };
  const held = key("held:");
  const sound = key("sound:");
  if (parts.length < 5) return undefined;
  const [framing, angle, camera] = parts.splice(0, 3);
  const light = parts.pop();
  const s: BreakdownShot = { from: +m[1]!, to: +m[2]!,
    framing: framing!, angle: angle!, camera: camera!,
    action: parts.join("; "), light: light! };
  if (held !== undefined) s.held = held;
  if (sound !== undefined) s.sound = sound;
  return s;
}
