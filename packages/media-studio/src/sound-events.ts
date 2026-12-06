// Sound named by event and time. A composition or a scene may say
// "a whoosh at 1.2 s" and the made kit supplies the sound. The studio
// package does not export this yet: it is read from its source, and
// the import moves to the package's index when the lead adds it.
import fs from "node:fs";
import path from "node:path";
import { composeSoundEvents } from "../../studio/src/sound/compose";
import { registerKitSynth } from "../../studio/src/sound/synth";

export { registerKitSynth };

/** A composition's JSON with its `soundEvents` turned into sources
 * and cues, their WAV files written under `work/sound`. A source that
 * is not a composition object, or has no events, comes back as it was.
 * Throws Error in the studio's words when an event is wrong. */
export function withSoundEvents(source: string, work: string): string {
  let raw: unknown;
  try { raw = JSON.parse(source); } catch { return source; }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)
    || !("soundEvents" in raw)) return source;
  const dir = path.join(work, "sound");
  fs.mkdirSync(dir, { recursive: true });
  const made = composeSoundEvents(raw as Record<string, unknown>, dir);
  return JSON.stringify(made.composition);
}
