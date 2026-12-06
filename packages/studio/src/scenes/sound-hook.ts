// SOUND ENGINE HOOK. A scene's cues.json may name an event ("click",
// "whoosh") instead of a file. Turning an event into sound is the job
// of the sound engine (src/sound/, another unit, not merged yet). Until
// it is, events are returned to the caller as `unsounded`. When the
// engine lands, it calls registerCueSynth once at start-up and the
// route then asks it for files; nothing else here changes.

export interface EventCue {
  id: string;
  event: string;
  /** Seconds from the start of the film. */
  at: number;
  gainDb: number;
}

export interface SynthCue {
  /** Which event cue the file sounds. */
  id: string;
  /** A WAV file the engine wrote. */
  file: string;
  /** Seconds where the file starts in the film, when that is not the
   * event's time (a whoosh begins before the moment it peaks on). */
  startSeconds?: number;
}

export type CueSynth = (
  events: readonly EventCue[], seconds: number, dir: string, fps: number,
) => Promise<SynthCue[]>;

let synth: CueSynth | null = null;

export function registerCueSynth(fn: CueSynth | null): void {
  synth = fn;
}

export const cueSynth = (): CueSynth | null => synth;
