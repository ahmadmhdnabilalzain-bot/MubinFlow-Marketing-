// Burned-in captions from word timings. A transcript gives each word
// a start and end in seconds on the film's clock; the studio's
// active-caption wants frames counted from the start of its own clip.
// This turns the one into the other, one clip per run of a language,
// and says what would make the captions hard to read.
export type TimedWord = { text: string; lang: "en" | "ar";
  start: number; end: number };

export type CaptionClip = { id: string; component: "active-caption";
  from: number; to: number; props: { words: { text: string;
    lang: "en" | "ar"; from: number; to: number }[]; group: number;
  size: number; y: number } };

export type CaptionOptions = { fps: number; group?: number;
  size?: number; y?: number;
  /** Seconds of silence that end a run (a new clip starts). */
  gap?: number };

/** Frames the group enters before its first word (active-caption). */
const ENTER = 4;
const TAIL = 8;

const frameOf = (s: number, fps: number) => Math.round(s * fps);

/** Runs: consecutive words of one language with no long silence. */
export function runsOf(words: TimedWord[], gap: number): TimedWord[][] {
  const runs: TimedWord[][] = [];
  for (const w of words) {
    const run = runs[runs.length - 1];
    const last = run?.[run.length - 1];
    if (run && last && last.lang === w.lang && w.start - last.end <= gap) {
      run.push(w);
    } else runs.push([w]);
  }
  return runs;
}

/** Caption clips for words in time order, frames from the clip start. */
export function captionClips(words: TimedWord[], o: CaptionOptions):
CaptionClip[] {
  const gap = o.gap ?? 1.5;
  return runsOf(words, gap).map((run, i) => {
    const first = frameOf((run[0] as TimedWord).start, o.fps);
    const end = frameOf((run[run.length - 1] as TimedWord).end, o.fps);
    const from = Math.max(0, first - ENTER - 2);
    return { id: `caption-${i + 1}-${(run[0] as TimedWord).lang}`,
      component: "active-caption" as const, from, to: end + TAIL,
      props: { group: o.group ?? 3, size: o.size ?? 96, y: o.y ?? 0.72,
        words: run.map((w) => ({ text: w.text, lang: w.lang,
          from: frameOf(w.start, o.fps) - from,
          to: Math.max(frameOf(w.end, o.fps), frameOf(w.start, o.fps) + 1)
            - from })) } };
  });
}

/** Faults that would make the captions wrong or hard to read; each is
 * a sentence. An empty list means none were found. */
export function checkCaptions(clips: CaptionClip[], fps: number): string[] {
  const out: string[] = [];
  const minFrames = Math.ceil(0.3 * fps / 2);
  clips.forEach((c, i) => {
    const next = clips[i + 1];
    if (next && next.from <= c.to && next.props.words[0]?.lang
      !== c.props.words[0]?.lang) {
      out.push(`${c.id} and ${next.id} are on screen together`);
    }
    c.props.words.forEach((w, k) => {
      if (w.to - w.from + 1 < minFrames) {
        out.push(`${c.id} word ${k + 1} "${w.text}" lasts under 0.15 s`);
      }
      const prev = c.props.words[k - 1];
      if (prev && w.from <= prev.from) {
        out.push(`${c.id} word ${k + 1} starts before the one before`);
      }
    });
  });
  return out;
}
