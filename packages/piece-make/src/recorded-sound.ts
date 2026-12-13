// Recorded voice, music and effects and pictures: tones and stills
// made by FFmpeg. A "voice" is a tone chopped at speech pace, one
// burst a word, with word times as a speech service would give them.
import path from "node:path";
import type { CaptionWord } from "@payroll/marketing-delivery-profiles";
import { ffmpeg } from "./ff";
import type { Made, Micros, PictureMaker, SoundMaker, VoiceMaker }
  from "./types";

export interface RecordedSound {
  /** AED micros for each character spoken. */
  voicePerChar: number; musicCost: Micros; effectCost: Micros;
  pictureCost: Micros;
}

const WORD_S = 0.34;

export function wordTimes(text: string): CaptionWord[] {
  return text.split(/\s+/).filter(Boolean).map((w, i) => ({ text: w,
    start: Math.round(i * WORD_S * 100) / 100,
    end: Math.round(((i + 1) * WORD_S - 0.04) * 100) / 100 }));
}

export function recordedVoice(o: RecordedSound): VoiceMaker {
  return { async speak(line, dir) {
    const words = wordTimes(line.text);
    const seconds = Math.max(0.8, words.length * WORD_S);
    const file = path.join(dir, `voice-${line.beat}.wav`);
    const hz = line.gender === "female" ? 220 : 130;
    await ffmpeg(["-f", "lavfi", "-i", `sine=f=${hz}:r=48000:d=`
      + `${seconds}`, "-af", `volume='0.6*gt(sin(2*PI*t/${WORD_S}),-0.2)'`
      + ":eval=frame", "-ac", "1", file]);
    const costAedMicros = Math.floor(o.voicePerChar * line.text.length);
    return { file, seconds, words, costAedMicros };
  } };
}

export function recordedSound(o: RecordedSound): SoundMaker {
  return {
    async music(seconds, dir): Promise<Made> {
      const file = path.join(dir, "music.wav");
      await ffmpeg(["-f", "lavfi", "-i", `sine=f=196:r=48000:d=${seconds}`,
        "-f", "lavfi", "-i", `sine=f=294:r=48000:d=${seconds}`,
        "-filter_complex", "amix=inputs=2:normalize=0,volume=0.5",
        "-ac", "2", file]);
      return { file, costAedMicros: o.musicCost };
    },
    async effect(name, seconds, dir): Promise<Made> {
      const file = path.join(dir, `sfx-${name}.wav`);
      await ffmpeg(["-f", "lavfi", "-i", `anoisesrc=d=${seconds}:r=48000:`
        + "a=0.4", "-af", `lowpass=f=1800,afade=t=out:st=0:d=${seconds}`,
      "-ac", "1", file]);
      return { file, costAedMicros: o.effectCost };
    },
  };
}

export function recordedPictures(o: RecordedSound): PictureMaker {
  return { async picture(r, dir): Promise<Made> {
    const file = path.join(dir, `picture-${r.index}.png`);
    await ffmpeg(["-f", "lavfi", "-i", `testsrc2=s=${r.width}x${r.height}`
      + `:r=1:d=1`, "-vf", `hue=h=${r.index * 50}`, "-frames:v", "1",
    file]);
    return { file, costAedMicros: o.pictureCost };
  } };
}
